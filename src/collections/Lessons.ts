import type { CollectionConfig } from 'payload'

import { getUser, hasPremiumAccess, isAdmin } from '@/access'

/**
 * Lessons — platform content (daily lessons, practice sets, articles).
 *
 * FREEMIUM GATING (server-side, defense in depth):
 * 1. Everyone (incl. logged-out visitors, for SEO) can read *metadata* of
 *    published lessons — title, excerpt, skill, level.
 * 2. The `content` field itself has field-level read access: it is stripped
 *    from API responses unless the lesson is free OR the requester has
 *    premium access. Premium content never reaches the client for free users.
 */
export const Lessons: CollectionConfig = {
  slug: 'lessons',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'skill', 'level', 'visibility', 'status'],
    group: 'Content',
  },
  access: {
    read: ({ req }) => {
      if (getUser(req)?.role === 'admin') return true
      return { status: { equals: 'published' } }
    },
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 160 },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'URL path: /lessons/<slug>' },
    },
    {
      name: 'excerpt',
      type: 'textarea',
      required: true,
      maxLength: 400,
      admin: { description: 'Public teaser — also used as the SEO description fallback.' },
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
      access: {
        // ★ The premium paywall lives HERE, on the server.
        read: ({ req, doc }) => {
          if (doc?.visibility !== 'premium') return true
          return hasPremiumAccess(getUser(req))
        },
      },
    },
    {
      name: 'skill',
      type: 'select',
      required: true,
      options: [
        { label: 'Listening', value: 'listening' },
        { label: 'Reading', value: 'reading' },
        { label: 'Writing', value: 'writing' },
        { label: 'Speaking', value: 'speaking' },
        { label: 'Vocabulary', value: 'vocabulary' },
        { label: 'Grammar', value: 'grammar' },
      ],
      index: true,
    },
    {
      name: 'level',
      type: 'select',
      required: true,
      defaultValue: 'band-5-6',
      options: [
        { label: 'Foundation', value: 'foundation' },
        { label: 'Band 5–6', value: 'band-5-6' },
        { label: 'Band 6–7', value: 'band-6-7' },
        { label: 'Band 7+', value: 'band-7-plus' },
      ],
    },
    {
      name: 'visibility',
      type: 'select',
      required: true,
      defaultValue: 'free',
      index: true,
      options: [
        { label: 'Free (everyone)', value: 'free' },
        { label: 'Premium', value: 'premium' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Keep 80–90% of lessons free — that is the mission.',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      index: true,
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar' } },
    {
      name: 'seo',
      type: 'group',
      fields: [
        { name: 'metaTitle', type: 'text', maxLength: 70 },
        { name: 'metaDescription', type: 'textarea', maxLength: 160 },
      ],
    },
  ],
}
