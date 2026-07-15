import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@payload-config'
import { RichText } from '@payloadcms/richtext-lexical/react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { getCurrentUser } from '@/lib/auth'

type Props = { params: Promise<{ slug: string }> }

async function fetchLesson(slug: string) {
  const payload = await getPayload({ config })
  const user = await getCurrentUser()
  const result = await payload.find({
    collection: 'lessons',
    where: { and: [{ slug: { equals: slug } }, { status: { equals: 'published' } }] },
    limit: 1,
    user: user ?? undefined,
    // Field-level access strips `content` for free users on premium lessons —
    // premium text NEVER reaches the client for non-subscribers.
    overrideAccess: false,
  })
  return result.docs[0] ?? null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const lesson = await fetchLesson(slug)
  if (!lesson) return { title: 'Lesson not found' }
  return {
    title: lesson.seo?.metaTitle ?? lesson.title,
    description: lesson.seo?.metaDescription ?? lesson.excerpt,
  }
}

export default async function LessonPage({ params }: Props) {
  const { slug } = await params
  const lesson = await fetchLesson(slug)
  if (!lesson) notFound()

  const isLocked = lesson.visibility === 'premium' && !lesson.content

  // JSON-LD Article schema for SEO.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: lesson.title,
    description: lesson.excerpt,
    datePublished: lesson.publishedAt ?? lesson.createdAt,
    author: { '@type': 'Organization', name: 'Mrs.IELTS' },
    isAccessibleForFree: lesson.visibility === 'free',
  }

  return (
    <article className="container max-w-3xl py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="mb-3 flex items-center gap-2">
        <Badge variant="secondary" className="capitalize">{lesson.skill}</Badge>
        <Badge variant="outline" className="capitalize">{lesson.level.replaceAll('-', ' ')}</Badge>
        {lesson.visibility === 'premium' && <Badge variant="warning">Premium</Badge>}
      </div>

      <h1 className="text-3xl font-bold md:text-4xl">{lesson.title}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{lesson.excerpt}</p>

      <hr className="my-8" />

      {isLocked ? (
        <div className="rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/50 p-10 text-center">
          <h2 className="text-xl font-semibold">This is a premium lesson 👑</h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
            Premium members unlock full mock tests, model answers and every deep-dive lesson —
            and directly fund the 90% of content that stays free for everyone.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/pricing"><Button>See premium plans</Button></Link>
            <Link href="/lessons"><Button variant="outline">Browse free lessons</Button></Link>
          </div>
        </div>
      ) : lesson.content ? (
        <div className="prose-slate max-w-none [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-semibold [&_p]:my-4 [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-6">
          <RichText data={lesson.content} />
        </div>
      ) : null}
    </article>
  )
}
