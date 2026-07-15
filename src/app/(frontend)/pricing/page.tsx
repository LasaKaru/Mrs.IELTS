import { Check } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { createSubscriptionCheckoutAction } from '@/actions/stripe'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getCurrentUser } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Premium — support the mission, unlock everything',
  description:
    'Mrs.IELTS premium: full mock tests with detailed feedback, unlimited downloads, ad-free experience and certificates. 90% of content stays free for everyone.',
}

const FREE_FEATURES = [
  'Daily lessons — every skill, every level',
  'Community access with human moderation',
  'Volunteer-led classrooms & teacher feedback',
  'Free onboarding assessment & progress tracking',
]

const PREMIUM_FEATURES = [
  'Everything in Free',
  'Full mock tests with detailed model answers & feedback',
  'Unlimited PDF downloads',
  'Ad-free experience',
  'Advanced study planner',
  'Course completion certificates',
]

export default async function PricingPage() {
  const user = await getCurrentUser()
  const isPremium = user?.subscriptionStatus === 'premium'

  return (
    <div className="container py-16">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-bold">Simple, honest pricing</h1>
        <p className="mt-4 text-muted-foreground">
          90% of Mrs.IELTS is free forever. Premium exists to keep it that way — every
          subscription funds free lessons and classrooms for students who can&apos;t pay.
        </p>
      </div>

      <div className="mx-auto mt-12 grid max-w-4xl gap-8 md:grid-cols-2">
        {/* Free plan */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Free</CardTitle>
            <CardDescription>Forever. No card required.</CardDescription>
            <div className="pt-2 text-4xl font-bold">$0</div>
          </CardHeader>
          <CardContent className="space-y-3">
            {FREE_FEATURES.map((feature) => (
              <div key={feature} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" aria-hidden />
                {feature}
              </div>
            ))}
            <Link href="/register" className="block pt-4">
              <Button variant="outline" className="w-full">Start free</Button>
            </Link>
          </CardContent>
        </Card>

        {/* Premium plan */}
        <Card className="relative border-teal-400 shadow-lg">
          <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-teal-600">
            Supports the mission
          </Badge>
          <CardHeader>
            <CardTitle className="text-xl">Premium</CardTitle>
            <CardDescription>Unlock everything, fund free education.</CardDescription>
            <div className="pt-2">
              <span className="text-4xl font-bold">$9</span>
              <span className="text-muted-foreground">/month</span>
              <span className="ml-3 text-sm text-muted-foreground">or $79/year (save 27%)</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {PREMIUM_FEATURES.map((feature) => (
              <div key={feature} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" aria-hidden />
                {feature}
              </div>
            ))}
            <div className="space-y-2 pt-4">
              {isPremium ? (
                <p className="text-center text-sm font-medium text-emerald-600">
                  You&apos;re already premium — thank you! 💙
                </p>
              ) : user ? (
                <>
                  <form action={createSubscriptionCheckoutAction}>
                    <input type="hidden" name="interval" value="monthly" />
                    <Button className="w-full" type="submit">Go premium — monthly</Button>
                  </form>
                  <form action={createSubscriptionCheckoutAction}>
                    <input type="hidden" name="interval" value="yearly" />
                    <Button variant="secondary" className="w-full" type="submit">
                      Go premium — yearly
                    </Button>
                  </form>
                </>
              ) : (
                <Link href="/register" className="block">
                  <Button className="w-full">Create a free account first</Button>
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <p className="mt-10 text-center text-sm text-muted-foreground">
        Cancel anytime from your dashboard via the Stripe customer portal.
        Prefer to give without a subscription?{' '}
        <Link href="/donate" className="text-primary underline">Make a donation</Link>.
      </p>
    </div>
  )
}
