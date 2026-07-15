import 'server-only'

import { getPayload } from 'payload'

import config from '@payload-config'
import type { User } from '@/payload-types'

/**
 * School-module server helpers (enrollment checks, rosters).
 * These complement Payload access control with cross-collection rules that
 * are cheaper to express here than as nested access queries.
 */

/** Is this student actively enrolled in the classroom? */
export async function isEnrolled(userId: number, classroomId: number): Promise<boolean> {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'enrollments',
    where: {
      and: [
        { student: { equals: userId } },
        { classroom: { equals: classroomId } },
        { status: { equals: 'active' } },
      ],
    },
    limit: 1,
    overrideAccess: true, // internal system check — result is boolean only
  })
  return result.totalDocs > 0
}

/**
 * Guard for classroom pages/actions: students must be enrolled; the owning
 * teacher and admins always pass. Throws on failure.
 */
export async function assertClassroomAccess(user: User, classroomId: number): Promise<void> {
  if (user.role === 'admin') return

  const payload = await getPayload({ config })
  const classroom = await payload.findByID({
    collection: 'classrooms',
    id: classroomId,
    depth: 0,
    overrideAccess: true,
  })
  if (!classroom) throw new Error('Classroom not found')

  const teacherId = typeof classroom.teacher === 'object' ? classroom.teacher.id : classroom.teacher
  if (user.role === 'teacher' && teacherId === user.id) return

  if (user.role === 'student' && (await isEnrolled(user.id, classroomId))) return

  throw new Error('You do not have access to this classroom.')
}

/** Active enrollment count (capacity checks). */
export async function activeEnrollmentCount(classroomId: number): Promise<number> {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'enrollments',
    where: {
      and: [{ classroom: { equals: classroomId } }, { status: { equals: 'active' } }],
    },
    limit: 0,
    overrideAccess: true,
  })
  return result.totalDocs
}
