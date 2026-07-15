'use server'

import { revalidatePath } from 'next/cache'
import { getPayload } from 'payload'

import config from '@payload-config'
import { isApprovedTeacher } from '@/access'
import { getCurrentUser } from '@/lib/auth'
import { activeEnrollmentCount } from '@/lib/school'
import {
  createClassroomSchema,
  joinClassroomSchema,
  type ActionResult,
} from '@/lib/validation'

/** Teachers (approved) create classrooms they own. */
export async function createClassroomAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please log in.' }
  if (user.role !== 'admin' && !isApprovedTeacher(user)) {
    return {
      ok: false,
      error:
        user.role === 'teacher'
          ? 'Your volunteer teacher application is still under review.'
          : 'Only approved volunteer teachers can create classrooms.',
    }
  }

  const parsed = createClassroomSchema.safeParse({
    name: formData.get('name'),
    description: formData.get('description') || undefined,
    level: formData.get('level'),
    maxStudents: formData.get('maxStudents'),
    schedule: formData.get('schedule') || undefined,
  })
  if (!parsed.success) {
    return { ok: false, error: 'Please fix the highlighted fields.', fieldErrors: parsed.error.flatten().fieldErrors }
  }

  const payload = await getPayload({ config })
  await payload.create({
    collection: 'classrooms',
    data: { ...parsed.data, teacher: user.id },
    user, // collection access + hooks enforce ownership
    overrideAccess: false,
  })

  revalidatePath('/dashboard')
  return { ok: true, message: 'Classroom created! Share the join code with your students.' }
}

/** Students join a classroom with its join code (capacity enforced here). */
export async function joinClassroomAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please log in.' }
  if (user.role !== 'student') return { ok: false, error: 'Only students can join classrooms.' }

  const parsed = joinClassroomSchema.safeParse({ joinCode: formData.get('joinCode') })
  if (!parsed.success) return { ok: false, error: 'Join codes look like "K7QX-2MNP".' }

  const payload = await getPayload({ config })

  const found = await payload.find({
    collection: 'classrooms',
    where: {
      and: [{ joinCode: { equals: parsed.data.joinCode } }, { status: { equals: 'active' } }],
    },
    limit: 1,
    overrideAccess: true,
  })
  const classroom = found.docs[0]
  if (!classroom) return { ok: false, error: 'No active classroom found for that code.' }

  const already = await payload.find({
    collection: 'enrollments',
    where: {
      and: [{ student: { equals: user.id } }, { classroom: { equals: classroom.id } }],
    },
    limit: 1,
    overrideAccess: true,
  })
  if (already.totalDocs > 0) return { ok: false, error: 'You are already enrolled in this classroom.' }

  const enrolled = await activeEnrollmentCount(classroom.id)
  if (enrolled >= classroom.maxStudents) {
    return { ok: false, error: 'This classroom is full — ask the teacher to raise the limit.' }
  }

  await payload.create({
    collection: 'enrollments',
    data: { student: user.id, classroom: classroom.id, status: 'active' },
    user,
    overrideAccess: false,
  })

  revalidatePath('/dashboard')
  return { ok: true, message: `Welcome to “${classroom.name}”! It now appears on your dashboard.` }
}
