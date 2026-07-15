import type { CollectionConfig, Where } from 'payload'

import { getUser, isApprovedTeacher, isApprovedTeacherOrAdmin } from '@/access'

/**
 * Assessments — created by teachers inside their classrooms (or by admins as
 * global/platform assessments when `classroom` is empty).
 *
 * Question types (MVP): MCQ (auto-gradable, Phase 2), writing task, speaking
 * prompt (student uploads a recording).
 *
 * ACCESS
 * ──────
 * - teacher: full CRUD on assessments they created
 * - student: read published assessments only. Enrollment in the classroom is
 *   additionally verified server-side in the page/action that renders it
 *   (see src/lib/school.ts → assertEnrolled). MCQ `correctOption` is hidden
 *   from students via field-level access.
 */
export const Assessments: CollectionConfig = {
  slug: 'assessments',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'classroom', 'createdBy', 'dueDate', 'published'],
    group: 'School',
  },
  access: {
    create: isApprovedTeacherOrAdmin,
    read: ({ req }): boolean | Where => {
      const user = getUser(req)
      if (!user) return false
      if (user.role === 'admin') return true
      if (user.role === 'teacher') {
        return { or: [{ createdBy: { equals: user.id } }, { published: { equals: true } }] }
      }
      return { published: { equals: true } }
    },
    update: ({ req }): boolean | Where => {
      const user = getUser(req)
      if (!user) return false
      if (user.role === 'admin') return true
      if (isApprovedTeacher(user)) return { createdBy: { equals: user.id } }
      return false
    },
    delete: ({ req }): boolean | Where => {
      const user = getUser(req)
      if (!user) return false
      if (user.role === 'admin') return true
      if (isApprovedTeacher(user)) return { createdBy: { equals: user.id } }
      return false
    },
  },
  hooks: {
    beforeChange: [
      ({ req, data, operation }) => {
        const user = getUser(req)
        if (operation === 'create') {
          data.createdBy = user?.id
          // Only admins may create global (classroom-less) assessments.
          if (user?.role !== 'admin' && !data.classroom) {
            throw new Error('Teachers must attach assessments to one of their classrooms.')
          }
        }
        // Keep totalMarks in sync with the questions array.
        if (Array.isArray(data.questions)) {
          data.totalMarks = data.questions.reduce(
            (sum: number, q: { marks?: number }) => sum + (q.marks ?? 0),
            0,
          )
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 160 },
    { name: 'description', type: 'textarea', maxLength: 4000 },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
      access: { update: () => false },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'classroom',
      type: 'relationship',
      relationTo: 'classrooms',
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Leave empty for a global platform assessment (admins only).',
      },
    },
    {
      name: 'questions',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        {
          name: 'questionType',
          type: 'select',
          required: true,
          defaultValue: 'mcq',
          options: [
            { label: 'Multiple choice', value: 'mcq' },
            { label: 'Writing task', value: 'writing' },
            { label: 'Speaking prompt (audio upload)', value: 'speaking' },
          ],
        },
        { name: 'prompt', type: 'textarea', required: true },
        {
          name: 'options',
          type: 'array',
          admin: { condition: (_, siblingData) => siblingData?.questionType === 'mcq' },
          fields: [{ name: 'text', type: 'text', required: true }],
        },
        {
          name: 'correctOption',
          type: 'number',
          min: 0,
          admin: {
            condition: (_, siblingData) => siblingData?.questionType === 'mcq',
            description: '0-based index of the correct option.',
          },
          access: {
            // Students must never receive the answer key.
            read: ({ req }) => req.user?.role === 'admin' || req.user?.role === 'teacher',
          },
        },
        { name: 'marks', type: 'number', required: true, defaultValue: 1, min: 0 },
      ],
    },
    { name: 'dueDate', type: 'date', admin: { position: 'sidebar' } },
    {
      name: 'totalMarks',
      type: 'number',
      admin: { position: 'sidebar', readOnly: true, description: 'Auto-computed from questions.' },
    },
    {
      name: 'published',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Students only see published assessments.' },
    },
  ],
}
