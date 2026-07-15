'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useActionState, useEffect, useState } from 'react'

import { submitAssessmentAction } from '@/actions/assessment'
import { Button } from '@/components/ui/button'
import type { ActionResult } from '@/lib/validation'
import { cn } from '@/lib/utils'

/**
 * Onboarding self-assessment quiz — 8 questions, 2 per IELTS skill.
 * The answer key lives on the SERVER (src/actions/assessment.ts); this
 * component only collects option indexes.
 */
const QUESTIONS: { skill: string; prompt: string; options: string[] }[] = [
  {
    skill: 'Listening',
    prompt: '“The lecture will now commence.” — What does “commence” mean?',
    options: ['End', 'Begin', 'Pause', 'Repeat'],
  },
  {
    skill: 'Listening',
    prompt: 'You hear: “The library is open daily except public holidays.” When is it closed?',
    options: ['Weekends', 'Every evening', 'Public holidays', 'Never'],
  },
  {
    skill: 'Reading',
    prompt: 'Choose the best synonym for “significant” in academic texts.',
    options: ['Important', 'Small', 'Colorful', 'Sudden'],
  },
  {
    skill: 'Reading',
    prompt: '“The results were inconclusive.” The study…',
    options: ['Proved the theory', 'Was cancelled', 'Did not give a clear answer', 'Was repeated'],
  },
  {
    skill: 'Writing',
    prompt: 'Which sentence is grammatically correct?',
    options: [
      'The number of students have increased.',
      'The number of students has increased.',
      'The number of students are increased.',
      'A number of students has increase.',
    ],
  },
  {
    skill: 'Writing',
    prompt: 'Best linking phrase to introduce a contrast in Task 2:',
    options: ['In addition', 'For example', 'As a result', 'On the other hand'],
  },
  {
    skill: 'Speaking',
    prompt: '“How long have you been living in your city?” Best natural answer:',
    options: [
      'Yes, I live in my city.',
      'My city is very big.',
      'For about five years now.',
      'I am living since childhood city.',
    ],
  },
  {
    skill: 'Speaking',
    prompt: 'Which phrase buys you thinking time naturally?',
    options: ['I don’t know.', 'That’s an interesting question…', 'Next question please.', 'Repeat.'],
  },
]

export function AssessmentQuiz() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<(number | null)[]>(Array(QUESTIONS.length).fill(null))
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(
    submitAssessmentAction,
    null,
  )

  useEffect(() => {
    if (state?.ok && state.redirectTo) {
      const t = setTimeout(() => router.push(state.redirectTo!), 2200)
      return () => clearTimeout(t)
    }
  }, [state, router])

  const question = QUESTIONS[step]
  const progress = ((step + 1) / QUESTIONS.length) * 100
  const allAnswered = answers.every((a) => a !== null)

  if (state?.ok) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-md rounded-2xl border bg-white p-10 text-center shadow-sm"
      >
        <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-emerald-500" aria-hidden />
        <h2 className="text-2xl font-bold">{state.message}</h2>
        <p className="mt-2 text-muted-foreground">
          Saved to your profile — taking you to your personalized dashboard…
        </p>
      </motion.div>
    )
  }

  return (
    <div className="mx-auto max-w-xl">
      {/* Progress bar */}
      <div className="mb-6" aria-hidden>
        <div className="h-2 overflow-hidden rounded-full bg-slate-200">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-teal-500"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.35 }}
          />
        </div>
        <p className="mt-2 text-right text-xs text-muted-foreground">
          Question {step + 1} of {QUESTIONS.length}
        </p>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -32 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl border bg-white p-8 shadow-sm"
        >
          <span className="mb-3 inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
            {question.skill}
          </span>
          <h2 className="mb-6 text-lg font-semibold">{question.prompt}</h2>

          <div role="radiogroup" aria-label={`Question ${step + 1}`} className="space-y-3">
            {question.options.map((option, i) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={answers[step] === i}
                onClick={() =>
                  setAnswers((prev) => prev.map((a, idx) => (idx === step ? i : a)))
                }
                className={cn(
                  'w-full rounded-lg border-2 px-4 py-3 text-left text-sm transition-colors',
                  answers[step] === i
                    ? 'border-teal-500 bg-teal-50 font-medium'
                    : 'border-border hover:border-slate-300',
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {state && !state.ok && (
        <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div className="mt-6 flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back
        </Button>

        {step < QUESTIONS.length - 1 ? (
          <Button
            onClick={() => setStep((s) => s + 1)}
            disabled={answers[step] === null}
          >
            Next <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
        ) : (
          <form action={formAction}>
            <input type="hidden" name="answers" value={JSON.stringify(answers)} />
            <Button type="submit" disabled={!allAnswered || pending}>
              {pending ? 'Scoring…' : 'See my estimated band'}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
