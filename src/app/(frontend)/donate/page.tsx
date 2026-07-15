import { Heart } from 'lucide-react'
import type { Metadata } from 'next'
import { getPayload } from 'payload'

import config from '@payload-config'
import { createDonationCheckoutAction } from '@/actions/stripe'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export const metadata: Metadata = {
  title: 'Support the mission — keep IELTS prep free forever',
  description:
    'Your one-time or monthly donation funds free lessons, volunteer classrooms and servers for students worldwide.',
}

export default async function DonatePage({
  searchParams,
}: {
  searchParams: Promise<{ thanks?: string; recurring?: string; error?: string }>
}) {
  const params = await searchParams

  // Transparent impact: aggregate donations server-side (no PII exposed).
  const payload = await getPayload({ config })
  const donations = await payload.find({
    collection: 'donations',
    limit: 500,
    overrideAccess: true, // aggregation only — individual records stay admin-only
  })
  const totalUsd = donations.docs.reduce((sum, d) => sum + d.amount, 0) / 100
  const donorCount = donations.totalDocs

  return (
    <div className="container max-w-4xl py-16">
      <div className="text-center">
        <Heart className="mx-auto mb-4 h-10 w-10 text-rose-500" aria-hidden />
        <h1 className="text-4xl font-bold">Keep it free — forever</h1>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          Mrs.IELTS is a community-funded school. Donations pay for servers, new lessons and
          tools for our volunteer teachers, so world-class IELTS prep never sits behind a
          paywall for those who can&apos;t afford it.
        </p>
      </div>

      {params.thanks && (
        <p role="status" className="mx-auto mt-6 max-w-md rounded-md bg-emerald-50 px-4 py-3 text-center text-sm font-medium text-emerald-700">
          Thank you! Your donation keeps free education alive. 💙
        </p>
      )}
      {params.error && (
        <p role="alert" className="mx-auto mt-6 max-w-md rounded-md bg-red-50 px-4 py-3 text-center text-sm text-red-700">
          Something went wrong with that donation — please try again.
        </p>
      )}

      {/* Transparency */}
      <div className="mx-auto mt-10 grid max-w-lg grid-cols-2 gap-4 text-center">
        <div className="rounded-xl border bg-white p-6">
          <div className="text-3xl font-bold text-teal-700">${totalUsd.toFixed(0)}</div>
          <div className="mt-1 text-xs text-muted-foreground">raised so far</div>
        </div>
        <div className="rounded-xl border bg-white p-6">
          <div className="text-3xl font-bold text-teal-700">{donorCount}</div>
          <div className="mt-1 text-xs text-muted-foreground">supporters</div>
        </div>
      </div>

      <Card className="mx-auto mt-10 max-w-md">
        <CardHeader>
          <CardTitle>Make a donation</CardTitle>
          <CardDescription>Secure checkout by Stripe — one-time or monthly.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createDonationCheckoutAction} className="space-y-4">
            <div className="grid grid-cols-4 gap-2" role="group" aria-label="Suggested amounts">
              {[5, 10, 25, 50].map((amount) => (
                <Button
                  key={amount}
                  type="submit"
                  name="amount"
                  value={amount}
                  variant="outline"
                >
                  ${amount}
                </Button>
              ))}
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Or a custom amount (USD)</Label>
              <Input id="amount" name="amount" type="number" min={1} max={10000} placeholder="15" />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="recurring"
                defaultChecked={Boolean(params.recurring)}
                className="h-4 w-4 rounded border-input"
              />
              Make it monthly 💪
            </label>
            <Button type="submit" className="w-full">
              Donate securely
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              Every month we publish what donations funded — lessons, classrooms and hosting.
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
