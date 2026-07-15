import type { Metadata } from 'next'

import { DonateCta } from '@/components/landing/donate-cta'
import { Features } from '@/components/landing/features'
import { Hero } from '@/components/landing/hero'
import { Testimonials } from '@/components/landing/testimonials'

export const metadata: Metadata = {
  title: 'Mrs.IELTS — Free IELTS Preparation, Forever',
  description:
    'Daily IELTS lessons, mock tests, volunteer-led classrooms and a supportive community. 90% free, sustained by donations and optional premium.',
}

/** JSON-LD structured data for SEO (Organization + EducationalOrganization). */
function StructuredData() {
  const siteUrl = process.env.NEXT_PUBLIC_SERVER_URL ?? 'https://mrsielts.com'
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: 'Mrs.IELTS',
    url: siteUrl,
    description:
      'Free IELTS preparation platform with daily lessons, volunteer-led classrooms and community support.',
    sameAs: [],
    offers: {
      '@type': 'Offer',
      category: 'Free',
      description: '90% of all IELTS lessons and practice are free forever.',
    },
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}

export default function LandingPage() {
  return (
    <>
      <StructuredData />
      <Hero />
      <Features />
      <Testimonials />
      <DonateCta />
    </>
  )
}
