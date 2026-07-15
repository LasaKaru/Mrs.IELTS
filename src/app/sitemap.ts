import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'

import config from '@payload-config'

const siteUrl = process.env.NEXT_PUBLIC_SERVER_URL ?? 'https://mrsielts.com'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: 'daily', priority: 1 },
    { url: `${siteUrl}/lessons`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/community`, changeFrequency: 'daily', priority: 0.7 },
    { url: `${siteUrl}/pricing`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/donate`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/register`, changeFrequency: 'monthly', priority: 0.5 },
  ]

  try {
    const payload = await getPayload({ config })
    const lessons = await payload.find({
      collection: 'lessons',
      where: { status: { equals: 'published' } },
      limit: 1000,
      select: { slug: true, updatedAt: true },
      overrideAccess: false,
    })
    const lessonRoutes: MetadataRoute.Sitemap = lessons.docs.map((lesson) => ({
      url: `${siteUrl}/lessons/${lesson.slug}`,
      lastModified: lesson.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.8,
    }))
    return [...staticRoutes, ...lessonRoutes]
  } catch {
    // DB unavailable at build time — still emit the static routes.
    return staticRoutes
  }
}
