import { CircleDollarSign, MessageSquareWarning, ShieldCheck, UserCheck, Users } from 'lucide-react'
import Link from 'next/link'
import type { Payload } from 'payload'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

/**
 * Admin overview (server component) — headline numbers + deep links into the
 * Payload admin panel where the real workflows live (post approval, teacher
 * approval, user management, payments).
 */
export async function AdminOverview({ payload }: { payload: Payload }) {
  const [pendingPosts, pendingTeachers, students, premiumUsers, donations] = await Promise.all([
    payload.find({
      collection: 'posts',
      where: { status: { equals: 'pending' } },
      limit: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'users',
      where: {
        and: [{ role: { equals: 'teacher' } }, { 'teacherProfile.approved': { not_equals: true } }],
      },
      limit: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'users',
      where: { role: { equals: 'student' } },
      limit: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'users',
      where: { subscriptionStatus: { equals: 'premium' } },
      limit: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'donations',
      limit: 200,
      sort: '-createdAt',
      overrideAccess: true,
    }),
  ])

  const donationTotal = donations.docs.reduce((sum, d) => sum + d.amount, 0) / 100

  const tiles = [
    {
      icon: MessageSquareWarning,
      label: 'Posts awaiting review',
      value: pendingPosts.totalDocs,
      href: '/admin/collections/posts?where[status][equals]=pending',
      urgent: pendingPosts.totalDocs > 0,
    },
    {
      icon: UserCheck,
      label: 'Teacher applications',
      value: pendingTeachers.totalDocs,
      href: '/admin/collections/users?where[role][equals]=teacher',
      urgent: pendingTeachers.totalDocs > 0,
    },
    { icon: Users, label: 'Students', value: students.totalDocs, href: '/admin/collections/users' },
    {
      icon: ShieldCheck,
      label: 'Premium subscribers',
      value: premiumUsers.totalDocs,
      href: '/admin/collections/users?where[subscriptionStatus][equals]=premium',
    },
    {
      icon: CircleDollarSign,
      label: 'Donations (recent, USD)',
      value: `$${donationTotal.toFixed(0)}`,
      href: '/admin/collections/donations',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {tiles.map((tile) => (
          <Link key={tile.label} href={tile.href}>
            <Card
              className={`h-full transition-colors hover:border-teal-400 ${
                tile.urgent ? 'border-amber-400 bg-amber-50/40' : ''
              }`}
            >
              <CardContent className="p-5">
                <tile.icon className="mb-2 h-5 w-5 text-teal-600" aria-hidden />
                <div className="text-2xl font-bold">{tile.value}</div>
                <div className="text-xs text-muted-foreground">{tile.label}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Admin panel</CardTitle>
          <CardDescription>
            Approve posts and volunteer teachers, manage users and roles, review classrooms,
            payments and donations — all in the Payload admin.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Link href="/admin">
            <Button>Open admin panel</Button>
          </Link>
          <Link href="/admin/collections/posts?where[status][equals]=pending">
            <Button variant="outline">Review pending posts</Button>
          </Link>
          <Link href="/admin/collections/lessons">
            <Button variant="outline">Manage lessons</Button>
          </Link>
        </CardContent>
      </Card>
      {/* PHASE 4: full MRR chart, failed-payment list, cohort retention. */}
    </div>
  )
}
