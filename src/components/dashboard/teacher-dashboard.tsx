import { ClipboardList, School, Users } from 'lucide-react'
import Link from 'next/link'
import type { Payload } from 'payload'

import { CreateClassroomForm } from '@/components/school/create-classroom-form'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { User } from '@/payload-types'

/**
 * Volunteer teacher dashboard (server component).
 * Data isolation: queries are scoped to THIS teacher and additionally
 * constrained by Payload access control (user + overrideAccess: false).
 */
export async function TeacherDashboard({ payload, user }: { payload: Payload; user: User }) {
  const approved = Boolean(user.teacherProfile?.approved)

  if (!approved) {
    return (
      <Card className="mx-auto max-w-xl text-center">
        <CardHeader>
          <CardTitle>Thanks for volunteering! 🙏</CardTitle>
          <CardDescription>
            An admin is reviewing your application. You&apos;ll get an email once you&apos;re
            approved — then you can create classrooms and assessments.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          In the meantime, explore the{' '}
          <Link href="/lessons" className="text-primary underline">
            lesson library
          </Link>{' '}
          and{' '}
          <Link href="/community" className="text-primary underline">
            community
          </Link>
          .
        </CardContent>
      </Card>
    )
  }

  const [classrooms, ungraded] = await Promise.all([
    payload.find({
      collection: 'classrooms',
      where: { teacher: { equals: user.id } },
      limit: 50,
      user,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'submissions',
      where: {
        and: [
          { 'assessment.createdBy': { equals: user.id } },
          { status: { equals: 'submitted' } },
        ],
      },
      depth: 1,
      limit: 10,
      sort: 'submittedAt',
      user,
      overrideAccess: false,
    }),
  ])

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <School className="h-5 w-5 text-blue-700" aria-hidden /> My classrooms
          </CardTitle>
          <CardDescription>Share a join code to invite students.</CardDescription>
        </CardHeader>
        <CardContent>
          {classrooms.docs.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No classrooms yet — create your first one on the right.
            </p>
          ) : (
            <ul className="space-y-3">
              {classrooms.docs.map((classroom) => (
                <li
                  key={classroom.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
                >
                  <div>
                    <Link
                      href={`/classrooms/${classroom.id}`}
                      className="font-medium hover:text-primary"
                    >
                      {classroom.name}
                    </Link>
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                      <Users className="h-3.5 w-3.5" aria-hidden />
                      max {classroom.maxStudents} students ·{' '}
                      <span className="capitalize">{classroom.level.replaceAll('-', ' ')}</span>
                    </div>
                  </div>
                  <Badge variant="outline" className="font-mono text-sm">
                    {classroom.joinCode}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Create a classroom</CardTitle>
        </CardHeader>
        <CardContent>
          <CreateClassroomForm />
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-teal-600" aria-hidden /> Grading queue
          </CardTitle>
          <CardDescription>
            Oldest ungraded submissions first. Grade in the classroom view or the admin panel.
            {/* PHASE 2: dedicated grading UI with rubric scores + voice feedback recorder. */}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {ungraded.docs.length === 0 ? (
            <p className="text-sm text-muted-foreground">All caught up — nothing to grade. 🎉</p>
          ) : (
            <ul className="space-y-2">
              {ungraded.docs.map((submission) => {
                const assessment =
                  typeof submission.assessment === 'object' ? submission.assessment : null
                const student = typeof submission.student === 'object' ? submission.student : null
                return (
                  <li
                    key={submission.id}
                    className="flex items-center justify-between rounded-lg border px-4 py-2 text-sm"
                  >
                    <span>
                      <strong>{student?.name ?? 'Student'}</strong> — {assessment?.title ?? 'Assessment'}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {submission.submittedAt
                        ? new Date(submission.submittedAt).toLocaleDateString()
                        : ''}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
