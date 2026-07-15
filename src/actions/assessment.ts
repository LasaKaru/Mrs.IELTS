'use server'

import { getPayload } from 'payload'

import config from '@payload-config'
import { getCurrentUser } from '@/lib/auth'
import { assessmentQuizSchema, type ActionResult } from '@/lib/validation'

/**
 * Onboarding self-assessment quiz.
 *
 * The answer key lives ONLY on the server — the client just posts option
 * indexes. Scoring maps to a rough band estimate and identifies weak skills,
 * stored on the user profile for personalized recommendations.
 *
 * MVP: 8 MCQs (2 per skill). PHASE 3: adaptive quiz + short writing sample
 * scored with AI assistance.
 */

// Correct option index for each of the 8 questions (see quiz component for the questions).
const ANSWER_KEY = [1, 2, 0, 2, 1, 3, 2, 1] as const
const SKILL_OF_QUESTION = [
  'listening',
  'listening',
  'reading',
  'reading',
  'writing',
  'writing',
  'speaking',
  'speaking',
] as const

export async function submitAssessmentAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please log in first.' }

  const raw = formData.get('answers')
  let answers: unknown
  try {
    answers = JSON.parse(typeof raw === 'string' ? raw : '[]')
  } catch {
    return { ok: false, error: 'Invalid submission.' }
  }
  const parsed = assessmentQuizSchema.safeParse({ answers })
  if (!parsed.success) return { ok: false, error: 'Please answer every question.' }

  // Score server-side.
  const perSkill: Record<string, { correct: number; total: number }> = {}
  let correct = 0
  parsed.data.answers.forEach((answer, i) => {
    const skill = SKILL_OF_QUESTION[i]
    perSkill[skill] ??= { correct: 0, total: 0 }
    perSkill[skill].total += 1
    if (answer === ANSWER_KEY[i]) {
      correct += 1
      perSkill[skill].correct += 1
    }
  })

  // Simple linear band estimate (0–8 correct → band 4.0–8.0, rounded to 0.5).
  const estimatedBand = Math.round((4 + (correct / ANSWER_KEY.length) * 4) * 2) / 2
  const weakSkills = (Object.entries(perSkill) as [
    'listening' | 'reading' | 'writing' | 'speaking',
    { correct: number; total: number },
  ][])
    .filter(([, s]) => s.correct < s.total)
    .map(([skill]) => skill)

  const payload = await getPayload({ config })
  await payload.update({
    collection: 'users',
    id: user.id,
    data: {
      assessmentResults: {
        estimatedBand,
        weakSkills,
        completedAt: new Date().toISOString(),
      },
    },
    overrideAccess: true, // user-owned field, validated above
  })

  return {
    ok: true,
    message: `Estimated band: ${estimatedBand.toFixed(1)}`,
    redirectTo: '/dashboard',
  }
}
