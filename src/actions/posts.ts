'use server'

import { revalidatePath } from 'next/cache'
import { getPayload } from 'payload'

import config from '@payload-config'
import { getCurrentUser } from '@/lib/auth'
import { createPostSchema, type ActionResult } from '@/lib/validation'

/**
 * Community post creation.
 * The Posts collection hooks force status='pending' and author=req.user, so
 * even this action cannot publish directly — only an admin approval can.
 */
export async function createPostAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please log in to post.' }

  const parsed = createPostSchema.safeParse({
    title: formData.get('title'),
    type: formData.get('type'),
    content: formData.get('content'),
  })
  if (!parsed.success) {
    return { ok: false, error: 'Please fix the highlighted fields.', fieldErrors: parsed.error.flatten().fieldErrors }
  }

  // Light anti-spam: max 5 pending posts per user.
  const payload = await getPayload({ config })
  const pending = await payload.find({
    collection: 'posts',
    where: { and: [{ author: { equals: user.id } }, { status: { equals: 'pending' } }] },
    limit: 0,
    overrideAccess: true,
  })
  if (pending.totalDocs >= 5) {
    return { ok: false, error: 'You have 5 posts awaiting review — please wait for moderation.' }
  }

  await payload.create({
    collection: 'posts',
    data: { ...parsed.data, author: user.id, status: 'pending' },
    user, // run WITH the user's permissions — hooks pin author + pending status
    overrideAccess: false,
  })

  revalidatePath('/community')
  return { ok: true, message: 'Post submitted! It will appear once an admin approves it.' }
}
