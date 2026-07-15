import type { Metadata } from 'next'
import { getPayload } from 'payload'

import config from '@payload-config'
import { logoutAction } from '@/actions/auth'
import { AdminOverview } from '@/components/dashboard/admin-overview'
import { StudentDashboard } from '@/components/dashboard/student-dashboard'
import { TeacherDashboard } from '@/components/dashboard/teacher-dashboard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { requireUser } from '@/lib/auth'

export const metadata: Metadata = { title: 'Dashboard' }

/**
 * Role-based dashboard — a single route that renders the right view after a
 * SERVER-side role check (requireUser + user.role). Each sub-dashboard runs
 * its own Payload queries with the user's permissions.
 */
export default async function DashboardPage() {
  const user = await requireUser()
  const payload = await getPayload({ config })

  return (
    <div className="container py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Hi, {user.name} 👋</h1>
          <div className="mt-1 flex items-center gap-2">
            <Badge variant="secondary" className="capitalize">
              {user.role === 'teacher' ? 'Volunteer Teacher' : user.role}
            </Badge>
            {user.subscriptionStatus === 'premium' && <Badge variant="success">Premium</Badge>}
            {user.role === 'teacher' && !user.teacherProfile?.approved && (
              <Badge variant="warning">Application under review</Badge>
            )}
          </div>
        </div>
        <form action={logoutAction}>
          <Button variant="outline" type="submit">
            Log out
          </Button>
        </form>
      </div>

      {user.role === 'admin' && <AdminOverview payload={payload} />}
      {user.role === 'teacher' && <TeacherDashboard payload={payload} user={user} />}
      {user.role === 'student' && <StudentDashboard payload={payload} user={user} />}
    </div>
  )
}
