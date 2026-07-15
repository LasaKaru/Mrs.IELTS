import type { CollectionConfig, Where } from 'payload'

import { getUser } from '@/access'

/**
 * Submissions — a student's answers to an assessment.
 *
 * PRIVACY: submissions contain student work — visibility is strictly limited to
 * the student themself, the teacher who authored the assessment, and admins.
 */
export const Submissions: CollectionConfig = {
  slug: 'submissions',
  admin: {
    defaultColumns: ['assessment', 'student', 'status', 'submittedAt'],
    group: 'School',
  },
  access: {
    create: ({ req }) => getUser(req)?.role === 'student' || getUser(req)?.role === 'admin',
    read: ({ req }): boolean | Where => {
      const user = getUser(req)
      if (!user) return false
      if (user.role === 'admin') return true
      if (user.role === 'teacher') return { 'assessment.createdBy': { equals: user.id } }
      return { student: { equals: user.id } }
    },
    // Teachers mark status (e.g. graded); students cannot alter a submission
    // after submitting (academic integrity) — MVP keeps it immutable for them.
    update: ({ req }): boolean | Where => {
      const user = getUser(req)
      if (!user) return false
      if (user.role === 'admin') return true
      if (user.role === 'teacher') return { 'assessment.createdBy': { equals: user.id } }
      return false
    },
    delete: ({ req }) => getUser(req)?.role === 'admin',
  },
  hooks: {
    beforeChange: [
      async ({ req, data, operation }) => {
        const user = getUser(req)
        if (operation === 'create' && user?.role !== 'admin') {
          data.student = user?.id
          data.submittedAt = new Date().toISOString()

          // Enforce due date server-side.
          const assessmentId = typeof data.assessment === 'object' ? data.assessment?.id : data.assessment
          if (assessmentId) {
            const assessment = await req.payload.findByID({
              collection: 'assessments',
              id: assessmentId,
              depth: 0,
            })
            if (assessment?.dueDate && new Date(assessment.dueDate) < new Date()) {
              throw new Error('The due date for this assessment has passed.')
            }
            if (!assessment?.published) {
              throw new Error('This assessment is not open for submissions.')
            }
          }
        }
        return data
      },
    ],
  },
  indexes: [
    // One submission per student per assessment.
    { fields: ['student', 'assessment'], unique: true },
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
      name: 'assessment',
      type: 'relationship',
      relationTo: 'assessments',
      required: true,
      index: true,
      access: { update: () => false },
    },
    {
      name: 'answers',
      type: 'array',
      fields: [
        { name: 'questionIndex', type: 'number', required: true, min: 0 },
        {
          name: 'answerText',
          type: 'textarea',
          admin: { description: 'MCQ answers store the chosen option index as text; writing tasks store the essay.' },
        },
        {
          name: 'file',
          type: 'relationship',
          relationTo: 'media',
          admin: { description: 'Speaking recordings / scanned work.' },
        },
      ],
    },
    { name: 'submittedAt', type: 'date' },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'submitted',
      options: [
        { label: 'Submitted', value: 'submitted' },
        { label: 'Graded', value: 'graded' },
      ],
      admin: { position: 'sidebar' },
    },
  ],
}
