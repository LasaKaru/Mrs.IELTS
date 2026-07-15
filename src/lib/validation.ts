import { z } from 'zod'

/**
 * Zod schemas — every Server Action validates its input here before touching
 * the database. Client-side form errors reuse the same schemas.
 */

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(100),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z
    .string()
    .min(10, 'Password must be at least 10 characters')
    .max(128)
    .regex(/[a-zA-Z]/, 'Include at least one letter')
    .regex(/[0-9]/, 'Include at least one number'),
  // ★ 'admin' is deliberately NOT accepted here — roles are whitelisted.
  role: z.enum(['student', 'teacher']),
  bio: z.string().trim().max(2000).optional(),
  qualifications: z.string().trim().max(2000).optional(),
})
export type RegisterInput = z.infer<typeof registerSchema>

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1, 'Password is required').max(128),
})
export type LoginInput = z.infer<typeof loginSchema>

export const assessmentQuizSchema = z.object({
  answers: z.array(z.number().int().min(0).max(3)).length(8),
})
export type AssessmentQuizInput = z.infer<typeof assessmentQuizSchema>

export const createPostSchema = z.object({
  title: z.string().trim().min(5, 'Title is too short').max(160),
  type: z.enum(['question', 'practice-answer', 'tip']),
  content: z.string().trim().min(20, 'Please write at least 20 characters').max(10000),
})
export type CreatePostInput = z.infer<typeof createPostSchema>

export const createClassroomSchema = z.object({
  name: z.string().trim().min(3).max(120),
  description: z.string().trim().max(2000).optional(),
  level: z.enum(['foundation', 'band-5-6', 'band-6-7', 'band-7-plus']),
  maxStudents: z.coerce.number().int().min(1).max(200),
  schedule: z.string().trim().max(200).optional(),
})
export type CreateClassroomInput = z.infer<typeof createClassroomSchema>

export const joinClassroomSchema = z.object({
  joinCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/, 'Join codes look like "K7QX-2MNP"'),
})
export type JoinClassroomInput = z.infer<typeof joinClassroomSchema>

export const donationSchema = z.object({
  amount: z.coerce.number().int().min(1, 'Minimum donation is $1').max(10000),
  recurring: z.coerce.boolean(),
})
export type DonationInput = z.infer<typeof donationSchema>

/** Standard result shape for Server Actions consumed by useActionState. */
export type ActionResult =
  | { ok: true; message?: string; redirectTo?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> }
