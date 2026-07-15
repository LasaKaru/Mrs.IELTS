import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import React from 'react'

import { Footer } from '@/components/layout/footer'
import { Navbar } from '@/components/layout/navbar'
import { getCurrentUser } from '@/lib/auth'

import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' })

const siteUrl = process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Mrs.IELTS — Free IELTS Preparation, Forever',
    template: '%s | Mrs.IELTS',
  },
  description:
    'Daily IELTS lessons, practice tests, volunteer-led classrooms and a supportive community. Free forever, sustained by donations and optional premium.',
  keywords: [
    'IELTS preparation',
    'free IELTS practice',
    'IELTS writing task 2',
    'IELTS speaking practice',
    'IELTS band 7',
    'English learning',
  ],
  openGraph: {
    type: 'website',
    siteName: 'Mrs.IELTS',
    url: siteUrl,
    title: 'Mrs.IELTS — Free IELTS Preparation, Forever',
    description:
      'Daily IELTS lessons, volunteer-led classrooms and a supportive global community. Free forever.',
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  themeColor: '#1e40af',
  width: 'device-width',
  initialScale: 1,
}

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()

  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-screen flex-col font-sans">
        {/* Skip link for keyboard users (WCAG 2.2 AA) */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          Skip to main content
        </a>
        <Navbar user={user ? { name: user.name, role: user.role } : null} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
