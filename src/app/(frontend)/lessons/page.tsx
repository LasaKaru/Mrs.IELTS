import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayload } from 'payload'

import config from '@payload-config'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getCurrentUser } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Free IELTS Lessons & Practice',
  description:
    'Daily IELTS lessons across Listening, Reading, Writing and Speaking — most of them free forever.',
}

export const revalidate = 300 // ISR — fresh content every 5 minutes

const SKILLS = ['listening', 'reading', 'writing', 'speaking', 'vocabulary', 'grammar'] as const

export default async function LessonsPage({
  searchParams,
}: {
  searchParams: Promise<{ skill?: string }>
}) {
  const params = await searchParams
  const skill = SKILLS.includes(params.skill as (typeof SKILLS)[number]) ? params.skill : undefined

  const payload = await getPayload({ config })
  const user = await getCurrentUser()

  const lessons = await payload.find({
    collection: 'lessons',
    where: {
      and: [
        { status: { equals: 'published' } },
        ...(skill ? [{ skill: { equals: skill } }] : []),
      ],
    },
    sort: '-publishedAt',
    limit: 30,
    user: user ?? undefined,
    overrideAccess: false, // premium `content` is stripped server-side for free users
  })

  return (
    <div className="container py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Lesson library</h1>
        <p className="mt-2 text-muted-foreground">
          A new lesson every day. Free lessons stay free — forever.
        </p>
      </div>

      {/* Skill filter */}
      <nav className="mb-8 flex flex-wrap gap-2" aria-label="Filter by skill">
        <Link href="/lessons">
          <Badge variant={!skill ? 'default' : 'outline'} className="cursor-pointer px-3 py-1">
            All
          </Badge>
        </Link>
        {SKILLS.map((s) => (
          <Link key={s} href={`/lessons?skill=${s}`}>
            <Badge
              variant={skill === s ? 'default' : 'outline'}
              className="cursor-pointer px-3 py-1 capitalize"
            >
              {s}
            </Badge>
          </Link>
        ))}
      </nav>

      {lessons.docs.length === 0 ? (
        <p className="text-muted-foreground">
          No lessons published yet — run <code>npm run seed</code> or add lessons in the admin panel.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {lessons.docs.map((lesson) => (
            <Link key={lesson.id} href={`/lessons/${lesson.slug}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardHeader>
                  <div className="mb-2 flex items-center gap-2">
                    <Badge variant="secondary" className="capitalize">
                      {lesson.skill}
                    </Badge>
                    {lesson.visibility === 'premium' && <Badge variant="warning">Premium</Badge>}
                  </div>
                  <CardTitle className="text-lg">{lesson.title}</CardTitle>
                  <CardDescription>{lesson.excerpt}</CardDescription>
                </CardHeader>
                <CardContent>
                  <span className="text-xs capitalize text-muted-foreground">
                    Level: {lesson.level.replaceAll('-', ' ')}
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
