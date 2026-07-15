'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@payload-config'
import { loginSchema, registerSchema, type ActionResult } from '@/lib/validation'

const TOKEN_COOKIE = 'payload-token'

/**
 * Register — public. Zod whitelists the role to student|teacher; the 'admin'
 * role is unreachable from any client input. Email verification is required
 * before first login (link is logged to the console when Resend isn't set up).
 */
export async function registerAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = registerSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
    role: formData.get('role'),
    bio: formData.get('bio') || undefined,
    qualifications: formData.get('qualifications') || undefined,
  })
  if (!parsed.success) {
    return { ok: false, error: 'Please fix the highlighted fields.', fieldErrors: parsed.error.flatten().fieldErrors }
  }
  const { name, email, password, role, bio, qualifications } = parsed.data

  const payload = await getPayload({ config })

  const existing = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    overrideAccess: true,
  })
  if (existing.totalDocs > 0) {
    return { ok: false, error: 'An account with this email already exists. Try logging in.' }
  }

  try {
    await payload.create({
      collection: 'users',
      data: {
        name,
        email,
        password,
        role, // safe: whitelisted by Zod above
        ...(role === 'teacher'
          ? {
              teacherProfile: {
                bio: bio ?? '',
                qualifications: qualifications ?? '',
                approved: false, // an admin must approve every volunteer teacher
              },
            }
          : {}),
      },
      // overrideAccess is required to set `role` (its field access is admin-only,
      // exactly so that raw REST clients can never self-assign a role).
      overrideAccess: true,
    })
  } catch (err) {
    payload.logger.error({ err }, 'Registration failed')
    return { ok: false, error: 'Could not create your account. Please try again.' }
  }

  return {
    ok: true,
    message:
      role === 'teacher'
        ? 'Account created! Verify your email, then an admin will review your volunteer application.'
        : 'Account created! Check your inbox to verify your email, then log in.',
    redirectTo: '/login?registered=1',
  }
}

/** Login — sets the HTTP-only auth cookie issued by Payload. */
export async function loginAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })
  if (!parsed.success) {
    return { ok: false, error: 'Enter a valid email and password.', fieldErrors: parsed.error.flatten().fieldErrors }
  }

  const payload = await getPayload({ config })

  let token: string | undefined
  let role: string | undefined
  let assessmentDone = false
  try {
    const result = await payload.login({
      collection: 'users',
      data: parsed.data,
    })
    token = result.token ?? undefined
    role = result.user?.role
    assessmentDone = Boolean(result.user?.assessmentResults?.completedAt)
  } catch {
    // Deliberately vague — do not reveal whether the email exists.
    return { ok: false, error: 'Incorrect email or password, or email not verified yet.' }
  }
  if (!token) return { ok: false, error: 'Login failed. Please try again.' }

  const cookieStore = await cookies()
  cookieStore.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })

  // Role-based onboarding: students without an assessment go to the quiz first.
  const destination =
    role === 'student' && !assessmentDone ? '/onboarding/assessment' : '/dashboard'
  return { ok: true, redirectTo: destination }
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(TOKEN_COOKIE)
  redirect('/')
}
