'use client'

import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { FadeIn } from '@/components/landing/motion'

/**
 * "Support the Mission — Keep it Free Forever" section.
 * Transparency numbers are placeholders — wire to real aggregated Donation
 * data (see /donate page) once donations start flowing.
 */
export function DonateCta() {
  return (
    <section className="container py-20" aria-labelledby="donate-heading">
      <FadeIn>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-800 to-teal-600 px-8 py-14 text-center text-white md:px-16">
          <motion.div
            aria-hidden
            className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <Heart className="mx-auto mb-4 h-10 w-10 text-rose-300" aria-hidden />
          <h2 id="donate-heading" className="text-3xl font-bold md:text-4xl">
            Support the mission — keep it free forever
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-blue-100">
            Every donation funds new lessons, keeps classrooms free and pays for the servers.
            Last month, donors funded <strong>28 new lessons</strong> and{' '}
            <strong>3 new volunteer classrooms</strong>.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link href="/donate">
              <Button size="lg" variant="secondary" className="w-full bg-white text-blue-800 hover:bg-blue-50 sm:w-auto">
                Donate once
              </Button>
            </Link>
            <Link href="/donate?recurring=1">
              <Button
                size="lg"
                variant="outline"
                className="w-full border-white/60 bg-transparent text-white hover:bg-white/10 sm:w-auto"
              >
                Give monthly
              </Button>
            </Link>
          </div>
        </div>
      </FadeIn>
    </section>
  )
}
