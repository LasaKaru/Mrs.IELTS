import type { Metadata } from 'next'

import { AssessmentQuiz } from '@/components/assessment/quiz'
import { requireUser } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Free level assessment',
  description: 'A quick 8-question quiz to estimate your IELTS band and find your weak skills.',
}

export default async function AssessmentPage() {
  await requireUser() // server-side gate — quiz results attach to the profile

  return (
    <div className="container py-12">
      <div className="mx-auto mb-10 max-w-xl text-center">
        <h1 className="text-3xl font-bold">Where are you today?</h1>
        <p className="mt-3 text-muted-foreground">
          Answer 8 quick questions. We&apos;ll estimate your band and point you at the lessons
          that matter most for you.
        </p>
      </div>
      <AssessmentQuiz />
    </div>
  )
}
