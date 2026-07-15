'use client'

import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Heart, Users } from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { AnimatedCounter } from '@/components/landing/motion'

const STATS = [
  { icon: Users, value: 12500, suffix: '+', label: 'students helped' },
  { icon: BookOpen, value: 340, suffix: '+', label: 'free lessons' },
  { icon: Heart, value: 85, suffix: '', label: 'volunteer teachers' },
]

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-blue-50 via-white to-white">
      {/* Decorative floating blobs */}
      <motion.div
        aria-hidden
        className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-teal-200/30 blur-3xl"
        animate={{ y: [0, 30, 0], x: [0, 20, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden
        className="absolute -right-24 top-40 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl"
        animate={{ y: [0, -25, 0], x: [0, -15, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="container relative py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-1.5 text-sm font-medium text-teal-800"
          >
            <Heart className="h-4 w-4 text-rose-500" aria-hidden />
            Free forever — sustained by our community
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl font-extrabold tracking-tight text-slate-900 md:text-6xl"
          >
            Reach your IELTS band with{' '}
            <span className="bg-gradient-to-r from-blue-700 to-teal-500 bg-clip-text text-transparent">
              daily practice
            </span>{' '}
            and real teachers
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground"
          >
            Daily lessons, mock tests, volunteer-led classrooms and a supportive global
            community. 90% of everything is free — and always will be.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Link href="/register">
              <Button size="lg" className="w-full sm:w-auto">
                Start free assessment
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
            </Link>
            <Link href="/register?role=teacher">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Become a volunteer teacher
              </Button>
            </Link>
          </motion.div>
        </div>

        {/* Animated stats */}
        <div className="mx-auto mt-16 grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-3">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.55 + i * 0.15 }}
              className="rounded-xl border bg-white/70 p-6 text-center shadow-sm backdrop-blur"
            >
              <stat.icon className="mx-auto mb-2 h-6 w-6 text-teal-600" aria-hidden />
              <div className="text-3xl font-bold text-slate-900">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </div>
              <div className="mt-1 text-sm text-muted-foreground">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
