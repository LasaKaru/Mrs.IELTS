'use client'

import {
  BookOpenCheck,
  GraduationCap,
  Headphones,
  MessagesSquare,
  PenLine,
  Trophy,
} from 'lucide-react'

import { FadeIn, HoverCard, Stagger, StaggerItem } from '@/components/landing/motion'

const FEATURES = [
  {
    icon: BookOpenCheck,
    title: 'Daily lessons — always free',
    text: 'A fresh lesson every day across Listening, Reading, Writing and Speaking, written by IELTS experts.',
  },
  {
    icon: GraduationCap,
    title: 'Real classrooms, real teachers',
    text: 'Join small classrooms run by volunteer native speakers and qualified IELTS teachers.',
  },
  {
    icon: PenLine,
    title: 'Assessments & feedback',
    text: 'Submit writing tasks and speaking recordings; get marks and personal feedback from your teacher.',
  },
  {
    icon: Headphones,
    title: 'Skill-targeted practice',
    text: 'Your onboarding assessment finds your weak skills so you practise what actually moves your band.',
  },
  {
    icon: MessagesSquare,
    title: 'A supportive community',
    text: 'Ask questions, share practice answers and tips — every post is human-moderated for quality.',
  },
  {
    icon: Trophy,
    title: 'Track your progress',
    text: 'Watch your estimated band grow with streaks, saved results and classroom reports.',
  },
]

export function Features() {
  return (
    <section className="container py-20" aria-labelledby="features-heading">
      <FadeIn className="mx-auto max-w-2xl text-center">
        <h2 id="features-heading" className="text-3xl font-bold tracking-tight md:text-4xl">
          Everything you need to reach band 7+
        </h2>
        <p className="mt-4 text-muted-foreground">
          Built by teachers and volunteers who believe world-class IELTS prep should not depend
          on your wallet.
        </p>
      </FadeIn>

      <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <StaggerItem key={feature.title}>
            <HoverCard className="h-full rounded-xl border bg-card p-6">
              <feature.icon className="mb-4 h-8 w-8 text-teal-600" aria-hidden />
              <h3 className="mb-2 font-semibold">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.text}</p>
            </HoverCard>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  )
}
