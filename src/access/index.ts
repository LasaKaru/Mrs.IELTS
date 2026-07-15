import type { Access, FieldAccess, PayloadRequest } from 'payload'

import type { User } from '@/payload-types'

/**
 * Central RBAC helpers used by every collection.
 *
 * SECURITY MODEL
 * ──────────────
 * All authorization happens here and in each collection's `access` config —
 * on the server, enforced by Payload for the Admin panel, REST, GraphQL AND
 * the Local API used by Server Components / Server Actions (unless a trusted
 * internal caller explicitly passes `overrideAccess: true`).
 *
 * Client-side checks (hiding buttons, redirects) are UX only. Never rely on them.
 */

export type Role = 'student' | 'teacher' | 'admin'

export const getUser = (req: PayloadRequest): User | null => (req.user as User | null) ?? null

export const isAdmin: Access = ({ req }) => getUser(req)?.role === 'admin'

export const isAdminField: FieldAccess = ({ req }) => getUser(req)?.role === 'admin'

export const isLoggedIn: Access = ({ req }) => Boolean(getUser(req))

export const anyone: Access = () => true

/** Admins, or the user themself (for Users collection). */
export const isAdminOrSelf: Access = ({ req, id }) => {
  const user = getUser(req)
  if (!user) return false
  if (user.role === 'admin') return true
  return { id: { equals: user.id } }
}

/** Volunteer teachers must be approved by an admin before gaining teacher powers. */
export const isApprovedTeacher = (user: User | null): boolean =>
  Boolean(user && user.role === 'teacher' && user.teacherProfile?.approved)

export const isApprovedTeacherOrAdmin: Access = ({ req }) => {
  const user = getUser(req)
  if (!user) return false
  return user.role === 'admin' || isApprovedTeacher(user)
}

/** True server-side premium check. Never trust a client-supplied flag. */
export const hasPremiumAccess = (user: User | null): boolean => {
  if (!user) return false
  if (user.role === 'admin' || user.role === 'teacher') return true
  return user.subscriptionStatus === 'premium'
}
