import type { MetadataRoute } from 'next'

const siteUrl = process.env.NEXT_PUBLIC_SERVER_URL ?? 'https://mrsielts.com'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Keep private/app areas out of the index.
        disallow: ['/admin', '/api/', '/dashboard', '/onboarding'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
