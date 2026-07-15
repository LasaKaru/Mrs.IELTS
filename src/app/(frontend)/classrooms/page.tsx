import type { Metadata } from 'next'
import { getPayload } from 'payload'

import config from '@payload-config'
import { JoinClassroomForm } from '@/components/school/join-classroom-form'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { requireUser } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Classrooms',
  description: 'Free classrooms run by volunteer native speakers and IELTS teachers.',
}

export default async function ClassroomsPage() {
  const user = await requireUser()
  const payload = await getPayload({ config })

  const classrooms = await payload.find({
    collection: 'classrooms',
    where: { status: { equals: 'active' } },
    depth: 1,
    limit: 50,
    sort: '-createdAt',
    user,
    overrideAccess: false,
  })

  return (
    <div className="container grid gap-10 py-12 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <h1 className="text-3xl font-bold">Open classrooms</h1>
        <p className="mt-2 text-muted-foreground">
          Small groups, real teachers, completely free. Ask the teacher for the join code.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {classrooms.docs.length === 0 ? (
            <p className="text-muted-foreground">No active classrooms yet — check back soon!</p>
          ) : (
            classrooms.docs.map((classroom) => {
              const teacher = typeof classroom.teacher === 'object' ? classroom.teacher : null
              return (
                <Card key={classroom.id}>
                  <CardHeader>
                    <Badge variant="secondary" className="w-fit capitalize">
                      {classroom.level.replaceAll('-', ' ')}
                    </Badge>
                    <CardTitle className="text-lg">{classroom.name}</CardTitle>
                    <CardDescription>{classroom.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground">
                    Teacher: {teacher?.name ?? 'Volunteer'}
                    {classroom.schedule ? ` · ${classroom.schedule}` : ''}
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>
      </div>

      {user.role === 'student' && (
        <div>
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Have a join code?</CardTitle>
            </CardHeader>
            <CardContent>
              <JoinClassroomForm />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
