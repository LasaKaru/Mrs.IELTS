import type { CollectionConfig, Where } from 'payload'

import { getUser } from '@/access'

/**
 * Enrollments — links a student to a classroom.
 *
 * Created via the `joinClassroom` Server Action (join-code + capacity check).
 * Visibility:
 *   - student: own enrollments only
 *   - teacher: enrollments of THEIR classrooms only (nested query constraint)
 *   - admin:   everything
 */
export const Enrollments: CollectionConfig = {
  slug: 'enrollments',
  admin: {
    defaultColumns: ['student', 'classroom', 'status'],
    group: 'School',
  },
  access: {
    // Creation goes through the Server Action which enforces join-code +
    // capacity, then hooks pin the student to the current user.
    create: ({ req }) => getUser(req)?.role === 'student' || getUser(req)?.role === 'admin',
    read: ({ req }): boolean | Where => {
      const user = getUser(req)
      if (!user) return false
      if (user.role === 'admin') return true
      if (user.role === 'teacher') return { 'classroom.teacher': { equals: user.id } }
      return { student: { equals: user.id } }
    },
    // Teachers can remove students from their own classrooms; students can leave.
    update: ({ req }): boolean | Where => {
      const user = getUser(req)
      if (!user) return false
      if (user.role === 'admin') return true
      if (user.role === 'teacher') return { 'classroom.teacher': { equals: user.id } }
      return { student: { equals: user.id } }
    },
    delete: ({ req }): boolean | Where => {
      const user = getUser(req)
      if (!user) return false
      if (user.role === 'admin') return true
      if (user.role === 'teacher') return { 'classroom.teacher': { equals: user.id } }
      return { student: { equals: user.id } }
    },
  },
  hooks: {
    beforeChange: [
      ({ req, data, operation }) => {
        const user = getUser(req)
        if (operation === 'create' && user?.role !== 'admin') {
          // A student can only ever enroll themself.
          data.student = user?.id
        }
        return data
      },
    ],
  },
  indexes: [
    // One enrollment per student per classroom.
    { fields: ['student', 'classroom'], unique: true },
  ],
  fields: [
    {
      name: 'student',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
      access: { update: () => false },
    },
    {
      name: 'classroom',
      type: 'relationship',
      relationTo: 'classrooms',
      required: true,
      index: true,
      access: { update: () => false },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'active',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Removed', value: 'removed' },
      ],
    },
    { name: 'joinedAt', type: 'date', defaultValue: () => new Date().toISOString() },
  ],
}
