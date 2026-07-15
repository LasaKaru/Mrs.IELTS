import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminField, isAdminOrSelf } from '@/access'

/**
 * Users — students, volunteer teachers and admins.
 *
 * Auth is handled by Payload (bcrypt-hashed passwords, HTTP-only cookie JWT,
 * login attempt lockout). Roles and subscription status are saved into the JWT
 * (`saveToJWT`) so server-side checks don't need an extra DB read.
 *
 * SECURITY
 * ────────
 * - `role` can only ever be changed by an admin (field-level access).
 *   Public registration goes through a Server Action (src/actions/auth.ts)
 *   that whitelists 'student' | 'teacher' via Zod — 'admin' is impossible.
 * - Stripe/subscription fields are admin-or-system only; the Stripe webhook
 *   updates them through the Local API with `overrideAccess: true` after
 *   verifying the webhook signature.
 */
export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    tokenExpiration: 60 * 60 * 24 * 7, // 7 days
    maxLoginAttempts: 5, // lockout brute force
    lockTime: 10 * 60 * 1000, // 10 minutes
    // Email verification. With RESEND_API_KEY unset (local dev), the
    // verification email is logged to the console instead of sent.
    verify: {
      generateEmailHTML: ({ token }) => {
        const url = `${process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000'}/verify?token=${token}`
        return `
          <h1>Welcome to Mrs.IELTS 🎓</h1>
          <p>Confirm your email to activate your account:</p>
          <p><a href="${url}">Verify my email</a></p>
          <p>If you didn't create an account, you can safely ignore this email.</p>
        `
      },
    },
  },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role', 'subscriptionStatus'],
    group: 'Platform',
  },
  access: {
    // Registration is public (Server Action validates the payload with Zod).
    create: () => true,
    // Users can read/update themselves; admins can manage everyone.
    // NOTE (Phase 2): extend `read` so teachers can read profiles of students
    // enrolled in their classrooms (needed for richer rosters).
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isAdmin,
    // Only admins may use the Payload admin UI's user management directly.
    admin: ({ req }) => req.user?.role === 'admin',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'student',
      saveToJWT: true,
      options: [
        { label: 'Student', value: 'student' },
        { label: 'Volunteer Teacher', value: 'teacher' },
        { label: 'Admin', value: 'admin' },
      ],
      access: {
        // CRITICAL: only admins can change roles — including on create via
        // the REST API. The registration Server Action sets student/teacher
        // through the Local API with overrideAccess + Zod whitelist.
        create: isAdminField,
        update: isAdminField,
      },
    },
    {
      name: 'subscriptionStatus',
      type: 'select',
      defaultValue: 'free',
      saveToJWT: true,
      options: [
        { label: 'Free', value: 'free' },
        { label: 'Premium', value: 'premium' },
        { label: 'Past due', value: 'past_due' },
        { label: 'Canceled', value: 'canceled' },
      ],
      access: {
        // Synced by the Stripe webhook (system) or corrected by an admin.
        create: isAdminField,
        update: isAdminField,
      },
      admin: { position: 'sidebar' },
    },
    {
      name: 'stripeCustomerID',
      type: 'text',
      admin: { position: 'sidebar', readOnly: true },
      access: { create: isAdminField, update: isAdminField },
      index: true,
    },
    {
      name: 'stripeSubscriptionID',
      type: 'text',
      admin: { position: 'sidebar', readOnly: true },
      access: { create: isAdminField, update: isAdminField },
    },
    {
      name: 'teacherProfile',
      type: 'group',
      admin: {
        condition: (data) => data?.role === 'teacher',
        description: 'Volunteer teacher application — reviewed by an admin.',
      },
      fields: [
        { name: 'bio', type: 'textarea' },
        {
          name: 'qualifications',
          type: 'textarea',
          admin: { description: 'IELTS scores, teaching certificates, native-speaker background…' },
        },
        {
          name: 'approved',
          type: 'checkbox',
          defaultValue: false,
          access: {
            // Only admins approve volunteer teachers.
            create: isAdminField,
            update: isAdminField,
          },
          admin: { description: 'Approved teachers can create classrooms and assessments.' },
        },
      ],
    },
    {
      name: 'assessmentResults',
      type: 'group',
      admin: { description: 'Result of the onboarding self-assessment quiz.' },
      fields: [
        { name: 'estimatedBand', type: 'number', min: 0, max: 9 },
        {
          name: 'weakSkills',
          type: 'select',
          hasMany: true,
          options: [
            { label: 'Listening', value: 'listening' },
            { label: 'Reading', value: 'reading' },
            { label: 'Writing', value: 'writing' },
            { label: 'Speaking', value: 'speaking' },
          ],
        },
        { name: 'completedAt', type: 'date' },
      ],
    },
    {
      name: 'country',
      type: 'text',
      admin: { description: 'Optional — used for anonymised impact stats.' },
    },
  ],
}
