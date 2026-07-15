import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@payload-config'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { requireUser } from '@/lib/auth'
import { assertClassroomAccess } from '@/lib/school'

export const metadata: Metadata = { title: 'Classroom' }

/**
 * Classroom detail — assessments + (for the owning teacher) the roster.
 * Access: enrolled students, the owning teacher, admins. Enforced by
 * assertClassroomAccess BEFORE any data is rendered.
 */
export default async function ClassroomDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const classroomId = Number(id)
  if (Number.isNaN(classroomId)) notFound()

  const user = await requireUser()

  try {
    await assertClassroomAccess(user, classroomId)
  } catch {
    notFound() // don't leak whether the classroom exists
  }

  const payload = await getPayload({ config })
  const classroom = await payload.findByID({
    collection: 'classrooms',
    id: classroomId,
    depth: 1,
    user,
    overrideAccess: false,
  })
  if (!classroom) notFound()

  const isOwner =
    user.role === 'admin' ||
    (typeof classroom.teacher === 'object' ? classroom.teacher.id : classroom.teacher) === user.id

  const [assessments, roster] = await Promise.all([
    payload.find({
      collection: 'assessments',
      where: {
        and: [
          { classroom: { equals: classroomId } },
          // Students only see published; owner sees drafts too (access control
          // also enforces this — the filter keeps the query intentional).
          ...(isOwner ? [] : [{ published: { equals: true } }]),
        ],
      },
      sort: 'dueDate',
      limit: 50,
      user,
      overrideAccess: false,
    }),
    isOwner
      ? payload.find({
          collection: 'enrollments',
          where: {
            and: [{ classroom: { equals: classroomId } }, { status: { equals: 'active' } }],
          },
          depth: 1,
          limit: 200,
          user,
          overrideAccess: false,
        })
      : Promise.resolve(null),
  ])

  const teacher = typeof classroom.teacher === 'object' ? classroom.teacher : null

  return (
    <div className="container py-12">
      <div className="mb-8">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="capitalize">{classroom.level.replaceAll('-', ' ')}</Badge>
          {isOwner && classroom.joinCode && (
            <Badge variant="outline" className="font-mono">Join code: {classroom.joinCode}</Badge>
          )}
        </div>
        <h1 className="mt-3 text-3xl font-bold">{classroom.name}</h1>
        <p className="mt-2 text-muted-foreground">{classroom.description}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Teacher: {teacher?.name ?? 'Volunteer'}
          {classroom.schedule ? ` · ${classroom.schedule}` : ''}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className={isOwner ? 'lg:col-span-2' : 'lg:col-span-3'}>
          <CardHeader>
            <CardTitle>Assessments</CardTitle>
            <CardDescription>
              {isOwner
                ? 'Create and manage assessments in the admin panel (Classroom → Assessments). Phase 2 adds an in-app builder.'
                : 'Complete assessments before their due date to get teacher feedback.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {assessments.docs.length === 0 ? (
              <p className="text-sm text-muted-foreground">No assessments yet.</p>
            ) : (
              <ul className="space-y-3">
                {assessments.docs.map((assessment) => (
                  <li key={assessment.id} className="rounded-lg border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-medium">{assessment.title}</div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {!assessment.published && <Badge variant="warning">Draft</Badge>}
                        <span>{assessment.totalMarks ?? 0} marks</span>
                        {assessment.dueDate && (
                          <span>due {new Date(assessment.dueDate).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>
                    {assessment.description && (
                      <p className="mt-2 text-sm text-muted-foreground">{assessment.description}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {isOwner && roster && (
          <Card>
            <CardHeader>
              <CardTitle>Roster ({roster.totalDocs}/{classroom.maxStudents})</CardTitle>
            </CardHeader>
            <CardContent>
              {roster.docs.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No students yet — share the join code above.
                </p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {roster.docs.map((enrollment) => {
                    const student =
                      typeof enrollment.student === 'object' ? enrollment.student : null
                    return (
                      <li key={enrollment.id} className="flex items-center justify-between rounded-md border px-3 py-2">
                        <span>{student?.name ?? 'Student'}</span>
                        {student?.assessmentResults?.estimatedBand && (
                          <Badge variant="outline">
                            ~{student.assessmentResults.estimatedBand.toFixed(1)}
                          </Badge>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
