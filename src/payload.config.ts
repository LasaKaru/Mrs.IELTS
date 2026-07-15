import path from 'path'
import { fileURLToPath } from 'url'

import { postgresAdapter } from '@payloadcms/db-postgres'
import { resendAdapter } from '@payloadcms/email-resend'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Assessments } from '@/collections/Assessments'
import { Classrooms } from '@/collections/Classrooms'
import { Donations } from '@/collections/Donations'
import { Enrollments } from '@/collections/Enrollments'
import { Grades } from '@/collections/Grades'
import { Lessons } from '@/collections/Lessons'
import { Media } from '@/collections/Media'
import { Posts } from '@/collections/Posts'
import { Submissions } from '@/collections/Submissions'
import { Users } from '@/collections/Users'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/**
 * Fail fast with a HELPFUL message when required env vars are missing.
 * (Without this, Payload throws a cryptic "missing secret key" from deep
 * inside getPayload.) Next.js loads `.env` from the project root automatically.
 */
const requiredEnv = ['PAYLOAD_SECRET', 'DATABASE_URI'] as const
const missing = requiredEnv.filter((key) => !process.env[key])
if (missing.length > 0) {
  throw new Error(
    `\n\n❌ Missing required environment variable(s): ${missing.join(', ')}\n\n` +
      `Fix:\n` +
      `  1. In the project root, copy the example file:\n` +
      `       macOS/Linux:  cp .env.example .env\n` +
      `       Windows:      copy .env.example .env\n` +
      `  2. Open .env and set:\n` +
      `       PAYLOAD_SECRET  → any long random string. Generate one with:\n` +
      `                         node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"\n` +
      `       DATABASE_URI    → your PostgreSQL connection string\n` +
      `  3. Make sure the file is named exactly ".env" (Windows Notepad may save ".env.txt").\n` +
      `  4. Restart the dev server (Ctrl+C, then pnpm dev / npm run dev).\n`,
  )
}

/**
 * Payload CMS 3 — installed inside the Next.js app.
 * Provides: collections + RBAC, the /admin panel, REST + Local APIs, hooks.
 */
export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000',
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: '— Mrs.IELTS Admin',
    },
  },
  collections: [
    Users,
    Media,
    Lessons,
    Posts,
    Classrooms,
    Enrollments,
    Assessments,
    Submissions,
    Grades,
    Donations,
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET ?? '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI ?? '',
    },
  }),
  // With RESEND_API_KEY unset (local dev), Payload falls back to a console
  // logger for outbound email (verification links appear in the terminal).
  ...(process.env.RESEND_API_KEY
    ? {
        email: resendAdapter({
          defaultFromAddress: process.env.EMAIL_FROM?.match(/<(.+)>/)?.[1] ?? 'hello@mrsielts.com',
          defaultFromName: 'Mrs.IELTS',
          apiKey: process.env.RESEND_API_KEY,
        }),
      }
    : {}),
  sharp,
  // CSRF / CORS: only trust our own origin.
  csrf: [process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000'],
  cors: [process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000'],
  // NOTE: Payload 3 has no built-in request rate limiting (unlike v2).
  // Login brute force is covered by maxLoginAttempts/lockTime on Users;
  // add IP rate limiting at the edge (Cloudflare WAF rules / Vercel firewall)
  // in production.
})
