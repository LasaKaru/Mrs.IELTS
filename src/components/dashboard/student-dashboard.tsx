import { BookOpen, Crown, Sparkles } from 'lucide-react'
import Link from 'next/link'
import type { Payload } from 'payload'

import { createPortalSessionAction } from '@/actions/stripe'
import { JoinClassroomForm } from '@/components/school/join-classroom-form'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { Classroom, User } from '@/payload-types'

/** Server component — all queries run with the student's own permissions. */
export async function StudentDashboard({ payload, user }: { payload: Payload; user: User }) {
  const [enrollments, submissions] = await Promise.all([
    payload.find({
      collection: 'enrollments',
      where: { and: [{ student: { equals: user.id } }, { status: { equals: 'active' } }] },
      depth: 1,
      limit: 20,
      user,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'submissions',
      where: { student: { equals: user.id } },
      depth: 1,
      limit: 10,
      sort: '-submittedAt',
      user,
      overrideAccess: false,
    }),
  ])

  const band = user.assessmentResults?.estimatedBand
  const weakSkills = user.assessmentResults?.weakSkills ?? []

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Progress snapshot */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-teal-600" aria-hidden /> Your progress
          </CardTitle>
          <CardDescription>
            {band
              ? `Estimated band ${band.toFixed(1)} — keep practising daily to move up.`
              : 'Take the free assessment so we can personalize your path.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {band ? (
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl bg-gradient-to-r from-blue-700 to-teal-500 px-6 py-4 text-3xl font-bold text-white">
                {band.toFixed(1)}
              </div>
              <div className="text-sm text-muted-foreground">
                {weakSkills.length > 0 ? (
                  <>
                    Focus areas:{' '}
                    {weakSkills.map((skill) => (
                      <Badge key={skill} variant="warning" className="mr-1 capitalize">
                        {skill}
                      </Badge>
                    ))}
                  </>
                ) : (
                  'Great balance across all four skills!'
                )}
              </div>
            </div>
          ) : (
            <Link href="/onboarding/assessment">
              <Button>Start free assessment</Button>
            </Link>
          )}

          <div className="mt-6">
            <h3 className="mb-2 text-sm font-semibold">Recent submissions</h3>
            {submissions.docs.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No submissions yet — join a classroom and complete your first assessment.
              </p>
            ) : (
              <ul className="space-y-2">
                {submissions.docs.map((submission) => {
                  const assessment =
                    typeof submission.assessment === 'object' ? submission.assessment : null
                  return (
                    <li
                      key={submission.id}
                      className="flex items-center justify-between rounded-lg border px-4 py-2 text-sm"
                    >
                      <span>{assessment?.title ?? 'Assessment'}</span>
                      <Badge variant={submission.status === 'graded' ? 'success' : 'secondary'}>
                        {submission.status === 'graded' ? 'Graded — view feedback' : 'Awaiting grading'}
                      </Badge>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Premium / membership */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-amber-500" aria-hidden /> Membership
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {user.subscriptionStatus === 'premium' ? (
            <>
              <p className="text-sm text-muted-foreground">
                You&apos;re premium — thank you for keeping Mrs.IELTS free for everyone! 💙
              </p>
              <form action={createPortalSessionAction}>
                <Button variant="outline" className="w-full" type="submit">
                  Manage subscription
                </Button>
              </form>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                Unlock full mock tests, unlimited downloads and an ad-free experience.
              </p>
              <Link href="/pricing" className="block">
                <Button className="w-full">Upgrade to premium</Button>
              </Link>
            </>
          )}
        </CardContent>
      </Card>

      {/* My classrooms */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-blue-700" aria-hidden /> My classrooms
          </CardTitle>
          <CardDescription>Classrooms you are enrolled in.</CardDescription>
        </CardHeader>
        <CardContent>
          {enrollments.docs.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Not enrolled yet — get a join code from a teacher or browse{' '}
              <Link href="/classrooms" className="text-primary underline">
                open classrooms
              </Link>
              .
            </p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {enrollments.docs.map((enrollment) => {
                const classroom =
                  typeof enrollment.classroom === 'object'
                    ? (enrollment.classroom as Classroom)
                    : null
                if (!classroom) return null
                return (
                  <li key={enrollment.id}>
                    <Link
                      href={`/classrooms/${classroom.id}`}
                      className="block rounded-lg border p-4 transition-colors hover:border-teal-400"
                    >
                      <div className="font-medium">{classroom.name}</div>
                      <div className="mt-1 text-xs capitalize text-muted-foreground">
                        {classroom.level.replaceAll('-', ' ')}
                        {classroom.schedule ? ` · ${classroom.schedule}` : ''}
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Join a classroom */}
      <Card>
        <CardHeader>
          <CardTitle>Join a classroom</CardTitle>
          <CardDescription>Enter the code your teacher shared.</CardDescription>
        </CardHeader>
        <CardContent>
          <JoinClassroomForm />
        </CardContent>
      </Card>
    </div>
  )
}
