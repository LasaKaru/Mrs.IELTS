'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Quote } from 'lucide-react'
import { useEffect, useState } from 'react'

/**
 * Placeholder testimonials — replace with real student stories before launch.
 * Auto-rotating, pausable, keyboard-accessible carousel.
 */
const TESTIMONIALS = [
  {
    quote:
      'I went from band 6.0 to 7.5 in three months using only the free lessons and my volunteer classroom. This platform changed my life.',
    name: 'Anjali',
    detail: 'Sri Lanka → nursing in Australia',
  },
  {
    quote:
      'My teacher gave voice feedback on every speaking task. I have never had that anywhere else — and it was free.',
    name: 'Ahmed',
    detail: 'Egypt → masters in the UK',
  },
  {
    quote:
      'As a volunteer teacher I run two classrooms of 20 students. The grading tools make it genuinely easy to help.',
    name: 'Sarah',
    detail: 'Volunteer teacher, Canada',
  },
]

export function Testimonials() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % TESTIMONIALS.length), 6000)
    return () => clearInterval(timer)
  }, [paused])

  const current = TESTIMONIALS[index]

  return (
    <section
      className="bg-slate-50 py-20"
      aria-labelledby="testimonials-heading"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="container mx-auto max-w-3xl text-center">
        <h2 id="testimonials-heading" className="text-3xl font-bold tracking-tight md:text-4xl">
          Stories from our community
        </h2>

        <div className="relative mt-10 min-h-[180px]">
          <AnimatePresence mode="wait">
            <motion.blockquote
              key={index}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.4 }}
              className="mx-auto max-w-2xl"
            >
              <Quote className="mx-auto mb-4 h-8 w-8 text-teal-500" aria-hidden />
              <p className="text-lg italic text-slate-700">“{current.quote}”</p>
              <footer className="mt-4 text-sm font-semibold text-slate-900">
                {current.name}
                <span className="ml-2 font-normal text-muted-foreground">{current.detail}</span>
              </footer>
            </motion.blockquote>
          </AnimatePresence>
        </div>

        <div className="mt-6 flex justify-center gap-2" role="tablist" aria-label="Testimonials">
          {TESTIMONIALS.map((t, i) => (
            <button
              key={t.name}
              role="tab"
              aria-selected={i === index}
              aria-label={`Show testimonial from ${t.name}`}
              onClick={() => setIndex(i)}
              className={`h-2.5 w-2.5 rounded-full transition-colors ${
                i === index ? 'bg-teal-600' : 'bg-slate-300 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
