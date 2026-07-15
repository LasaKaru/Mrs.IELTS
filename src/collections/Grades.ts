import type { CollectionConfig, Where } from 'payload'

import { getUser, isApprovedTeacher } from '@/access'

/**
 * Grades — a teacher's mark + feedback for one submission.
 *
 * PRIVACY: marks are sensitive student data. Read access is limited to the
 * grading teacher, the student who owns the submission, and admins.
 *
 * MVP: score + written feedback (+ optional voice feedback upload).
 * PHASE 2: per-question rubric scores, band-descriptor breakdowns, moderation
 * (second-marker) workflow, class analytics.
 */
export const Grades: CollectionConfig = {
  slug: 'grades',
  admin: {
    defaultColumns: ['submission', 'gradedBy', 'score', 'gradedAt'],
    group: 'School',
  },
  access: {
    create: ({ req }): boolean | Where => {
      const user = getUser(req)
      return user?.role === 'admin' || isApprovedTeacher(user)
    },
    read: ({ req }): boolean | Where => {
      const user = getUser(req)
      if (!user) return false
      if (user.role === 'admin') return true
      if (user.role === 'teacher') return { gradedBy: { equals: user.id } }
      // Students see grades for their own submissions.
      return { 'submission.student': { equals: user.id } }
    },
    update: ({ req }): boolean | Where => {
      const user = getUser(req)
      if (!user) return false
      if (user.role === 'admin') return true
      if (isApprovedTeacher(user)) return { gradedBy: { equals: user.id } }
      return false
    },
    delete: ({ req }) => getUser(req)?.role === 'admin',
  },
  hooks: {
    beforeChange: [
      async ({ req, data, operation }) => {
        const user = getUser(req)
        if (operation === 'create') {
          data.gradedBy = user?.id
          data.gradedAt = new Date().toISOString()

          // A teacher may only grade submissions to THEIR OWN assessments.
          if (user?.role === 'teacher') {
            const submissionId =
              typeof data.submission === 'object' ? data.submission?.id : data.submission
            const submission = await req.payload.findByID({
              collection: 'submissions',
              id: submissionId,
              depth: 1,
            })
            const assessment = submission?.assessment
            const createdBy =
              typeof assessment === 'object' && assessment !== null
                ? typeof assessment.createdBy === 'object'
                  ? assessment.createdBy?.id
                  : assessment.createdBy
                : undefined
            if (String(createdBy) !== String(user.id)) {
              throw new Error('You can only grade submissions to your own assessments.')
            }
          }
        }
        return data
      },
    ],
    afterChange: [
      // Mark the submission as graded so student dashboards update.
      async ({ req, doc, operation }) => {
        if (operation === 'create') {
          const submissionId = typeof doc.submission === 'object' ? doc.submission?.id : doc.submission
          if (submissionId) {
            await req.payload.update({
              collection: 'submissions',
              id: submissionId,
              data: { status: 'graded' },
              overrideAccess: true, // system update after an authorized grade
            })
          }
        }
      },
    ],
  },
  indexes: [{ fields: ['submission'], unique: true }],
  fields: [
    {
      name: 'submission',
      type: 'relationship',
      relationTo: 'submissions',
      required: true,
      index: true,
      access: { update: () => false },
    },
    {
      name: 'gradedBy',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      access: { update: () => false },
      admin: { readOnly: true },
    },
    { name: 'score', type: 'number', required: true, min: 0 },
    {
      name: 'feedback',
      type: 'textarea',
      maxLength: 8000,
      admin: { description: 'Written feedback shown to the student.' },
    },
    {
      name: 'voiceFeedback',
      type: 'relationship',
      relationTo: 'media',
      admin: { description: 'Optional audio feedback recording.' },
    },
    { name: 'gradedAt', type: 'date' },
  ],
}
