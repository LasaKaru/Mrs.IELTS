import 'server-only'

import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@payload-config'
import type { User } from '@/payload-types'
import { hasPremiumAccess } from '@/access'

/**
 * Server-side auth helpers. `import 'server-only'` guarantees none of this can
 * ever leak into a client bundle.
 */

/** Returns the authenticated user (from the HTTP-only payload-token cookie) or null. */
export async function getCurrentUser(): Promise<User | null> {
  const payload = await getPayload({ config })
  const requestHeaders = await getHeaders()
  const { user } = await payload.auth({ headers: requestHeaders })
  return (user as User | null) ?? null
}

/** Use in protected pages/layouts: redirects to /login when unauthenticated. */
export async function requireUser(): Promise<User> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return user
}

/** Require one of the given roles — redirects to the user's own dashboard otherwise. */
export async function requireRole(...roles: User['role'][]): Promise<User> {
  const user = await requireUser()
  if (!roles.includes(user.role)) redirect('/dashboard')
  return user
}

/** Server-side premium check for gated pages/actions. */
export async function requirePremium(): Promise<User> {
  const user = await requireUser()
  if (!hasPremiumAccess(user)) redirect('/pricing')
  return user
}
