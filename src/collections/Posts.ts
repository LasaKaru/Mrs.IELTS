import type { CollectionConfig, Where } from 'payload'

import { getUser, isAdmin, isAdminField } from '@/access'

/**
 * Posts — community content (questions, practice answers, tips).
 *
 * MODERATION WORKFLOW (MVP-ready)
 * ───────────────────────────────
 *   user creates post ──▶ status: "pending"
 *   admin reviews in the Payload admin panel ──▶ "approved" (public) or
 *   "rejected" (author sees the reason in their dashboard).
 *
 * Enforced by hooks + field-level access — a non-admin physically cannot
 * write `status`, so there is no way to self-publish, even via raw REST calls.
 */
export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'author', 'type', 'status'],
    group: 'Community',
    description: 'User posts awaiting review appear here with status "Pending".',
  },
  access: {
    create: ({ req }) => Boolean(getUser(req)),
    // Public sees approved posts; authors always see their own; admins see all.
    read: ({ req }): boolean | Where => {
      const user = getUser(req)
      if (user?.role === 'admin') return true
      if (user) {
        return {
          or: [{ status: { equals: 'approved' } }, { author: { equals: user.id } }],
        }
      }
      return { status: { equals: 'approved' } }
    },
    // Authors may edit while still pending (edits keep it pending); admins always.
    update: ({ req }): boolean | Where => {
      const user = getUser(req)
      if (!user) return false
      if (user.role === 'admin') return true
      return {
        and: [{ author: { equals: user.id } }, { status: { equals: 'pending' } }],
      }
    },
    delete: ({ req }): boolean | Where => {
      const user = getUser(req)
      if (!user) return false
      if (user.role === 'admin') return true
      return { author: { equals: user.id } }
    },
  },
  hooks: {
    beforeChange: [
      ({ req, data, operation, originalDoc }) => {
        const user = getUser(req)
        const isAdminUser = user?.role === 'admin'

        if (operation === 'create') {
          // Author is always the logged-in user — never client-supplied.
          if (!isAdminUser) data.author = user?.id
          // Every new post starts pending (defense in depth on top of field access).
          if (!isAdminUser) data.status = 'pending'
        }

        if (operation === 'update' && !isAdminUser) {
          // Author edits reset the post to pending for re-review.
          data.status = 'pending'
        }

        // Record moderation metadata when an admin decides.
        if (isAdminUser && data.status === 'approved' && originalDoc?.status !== 'approved') {
          data.approvedBy = user?.id
          data.publishedAt = new Date().toISOString()
        }

        return data
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 160 },
    {
      name: 'type',
      type: 'select',
      required: true,
      defaultValue: 'question',
      options: [
        { label: 'Question', value: 'question' },
        { label: 'Practice answer (for feedback)', value: 'practice-answer' },
        { label: 'Tip / Resource', value: 'tip' },
      ],
    },
    {
      name: 'content',
      type: 'textarea',
      required: true,
      maxLength: 10000,
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
      access: { update: () => false }, // authorship is immutable
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      index: true,
      options: [
        { label: 'Pending review', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
      ],
      access: {
        // Only admins moderate. Hook above adds a second safety net.
        create: isAdminField,
        update: isAdminField,
      },
      admin: { position: 'sidebar' },
    },
    {
      name: 'reviewNote',
      type: 'textarea',
      access: { create: isAdminField, update: isAdminField },
      admin: {
        position: 'sidebar',
        description: 'Shown to the author when a post is rejected.',
      },
    },
    {
      name: 'approvedBy',
      type: 'relationship',
      relationTo: 'users',
      access: { create: isAdminField, update: isAdminField },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'publishedAt',
      type: 'date',
      access: { create: isAdminField, update: isAdminField },
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
}
