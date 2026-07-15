import type { CollectionConfig, Where } from 'payload'

import { getUser, isApprovedTeacher, isApprovedTeacherOrAdmin } from '@/access'

/** Random human-friendly join code, e.g. "K7QX-2MNP". */
const generateJoinCode = (): string => {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // no lookalikes
  const pick = () => alphabet[Math.floor(Math.random() * alphabet.length)]
  return `${pick()}${pick()}${pick()}${pick()}-${pick()}${pick()}${pick()}${pick()}`
}

/**
 * Classrooms — created and managed by approved volunteer teachers.
 *
 * DATA ISOLATION: a teacher can only update/delete their OWN classrooms
 * (query-constrained access), and can never see another teacher's private
 * data through this collection. Students can browse active classrooms in
 * order to join them.
 */
export const Classrooms: CollectionConfig = {
  slug: 'classrooms',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'teacher', 'level', 'status'],
    group: 'School',
  },
  access: {
    create: isApprovedTeacherOrAdmin,
    // Logged-in users can browse active classrooms; teachers/admins see their own regardless of status.
    read: ({ req }): boolean | Where => {
      const user = getUser(req)
      if (!user) return { status: { equals: 'active' } } // public directory (name/level only shown in UI)
      if (user.role === 'admin') return true
      if (user.role === 'teacher') {
        return { or: [{ status: { equals: 'active' } }, { teacher: { equals: user.id } }] }
      }
      return { status: { equals: 'active' } }
    },
    update: ({ req }): boolean | Where => {
      const user = getUser(req)
      if (!user) return false
      if (user.role === 'admin') return true
      if (isApprovedTeacher(user)) return { teacher: { equals: user.id } }
      return false
    },
    delete: ({ req }): boolean | Where => {
      const user = getUser(req)
      if (!user) return false
      if (user.role === 'admin') return true
      if (isApprovedTeacher(user)) return { teacher: { equals: user.id } }
      return false
    },
  },
  hooks: {
    beforeChange: [
      ({ req, data, operation }) => {
        const user = getUser(req)
        if (operation === 'create') {
          // Owner is always the creator unless an admin assigns explicitly.
          if (user?.role !== 'admin' || !data.teacher) data.teacher = user?.id
          if (!data.joinCode) data.joinCode = generateJoinCode()
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 120 },
    { name: 'description', type: 'textarea', maxLength: 2000 },
    {
      name: 'teacher',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
      access: { update: ({ req }) => req.user?.role === 'admin' },
      admin: { position: 'sidebar' },
    },
    {
      name: 'level',
      type: 'select',
      required: true,
      defaultValue: 'band-5-6',
      options: [
        { label: 'Foundation (below band 5)', value: 'foundation' },
        { label: 'Band 5–6', value: 'band-5-6' },
        { label: 'Band 6–7', value: 'band-6-7' },
        { label: 'Band 7+', value: 'band-7-plus' },
      ],
    },
    {
      name: 'maxStudents',
      type: 'number',
      required: true,
      defaultValue: 25,
      min: 1,
      max: 200,
    },
    {
      name: 'schedule',
      type: 'text',
      admin: { description: 'Free-text for MVP, e.g. "Tue & Thu 18:00 UTC". Phase 3: calendar integration.' },
    },
    {
      name: 'joinCode',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Students join with this code.',
      },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'active',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Archived', value: 'archived' },
      ],
      admin: { position: 'sidebar' },
    },
  ],
}
