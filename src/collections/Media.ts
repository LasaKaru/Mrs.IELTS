import type { CollectionConfig } from 'payload'

import { isAdmin, isLoggedIn } from '@/access'

/**
 * Media — file uploads (lesson images, PDFs, submission attachments,
 * voice feedback recordings).
 *
 * SECURITY
 * ────────
 * - Reads require authentication; landing-page/static marketing assets should
 *   live in /public instead.
 * - PRODUCTION NOTE: move storage to S3-compatible object storage
 *   (Cloudflare R2 / Supabase Storage) via @payloadcms/storage-s3 and serve
 *   files through Payload so these access rules keep applying. Student
 *   submission files are sensitive — never expose a public bucket.
 */
export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Platform' },
  access: {
    read: isLoggedIn,
    create: isLoggedIn,
    update: isAdmin,
    delete: isAdmin,
  },
  upload: {
    staticDir: 'media',
    mimeTypes: [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/svg+xml',
      'application/pdf',
      'audio/mpeg',
      'audio/mp4',
      'audio/webm',
      'audio/wav',
    ],
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 300, position: 'centre' },
      { name: 'card', width: 768, height: 512, position: 'centre' },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      admin: { description: 'Accessibility: describe the file for screen readers.' },
    },
  ],
}
