'use server'

import { redirect } from 'next/navigation'

import { getCurrentUser, requireUser } from '@/lib/auth'
import { PREMIUM_PRICES, stripe, type PremiumInterval } from '@/lib/stripe'
import { donationSchema } from '@/lib/validation'

const serverURL = () => process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000'

/**
 * Premium subscription checkout (Stripe Checkout, hosted page).
 * Subscription state is synced back by the webhook — never by the client.
 */
export async function createSubscriptionCheckoutAction(formData: FormData): Promise<void> {
  const user = await requireUser()

  const interval = (formData.get('interval') === 'yearly' ? 'yearly' : 'monthly') as PremiumInterval
  const price = PREMIUM_PRICES[interval]
  if (!price) throw new Error('Stripe price is not configured (STRIPE_PRICE_PREMIUM_*).')

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    line_items: [{ price, quantity: 1 }],
    // client_reference_id ties the Stripe session to OUR user id for the webhook.
    client_reference_id: String(user.id),
    customer: user.stripeCustomerID ?? undefined,
    customer_email: user.stripeCustomerID ? undefined : user.email,
    allow_promotion_codes: true,
    success_url: `${serverURL()}/dashboard?upgraded=1`,
    cancel_url: `${serverURL()}/pricing?canceled=1`,
    metadata: { userId: String(user.id), kind: 'premium_subscription' },
  })

  redirect(session.url ?? '/pricing')
}

/** One-time or recurring donation checkout. Works for guests too. */
export async function createDonationCheckoutAction(formData: FormData): Promise<void> {
  const parsed = donationSchema.safeParse({
    amount: formData.get('amount'),
    recurring: formData.get('recurring') === 'on',
  })
  if (!parsed.success) redirect('/donate?error=invalid')

  const user = await getCurrentUser() // optional — donations are open to everyone
  const amountCents = parsed.data.amount * 100

  const session = await stripe.checkout.sessions.create({
    mode: parsed.data.recurring ? 'subscription' : 'payment',
    line_items: [
      {
        price_data: {
          currency: 'usd',
          unit_amount: amountCents,
          product_data: {
            name: parsed.data.recurring
              ? 'Monthly donation — Keep Mrs.IELTS free forever'
              : 'One-time donation — Keep Mrs.IELTS free forever',
          },
          ...(parsed.data.recurring ? { recurring: { interval: 'month' as const } } : {}),
        },
        quantity: 1,
      },
    ],
    client_reference_id: user ? String(user.id) : undefined,
    customer_email: user?.email,
    success_url: `${serverURL()}/donate?thanks=1`,
    cancel_url: `${serverURL()}/donate`,
    metadata: {
      kind: 'donation',
      donationType: parsed.data.recurring ? 'recurring' : 'one_time',
      ...(user ? { userId: String(user.id) } : {}),
    },
  })

  redirect(session.url ?? '/donate')
}

/** Stripe Customer Portal — subscribers manage/cancel their own plan. */
export async function createPortalSessionAction(): Promise<void> {
  const user = await requireUser()
  if (!user.stripeCustomerID) redirect('/pricing')

  const session = await stripe.billingPortal.sessions.create({
    customer: user.stripeCustomerID,
    return_url: `${serverURL()}/dashboard`,
  })
  redirect(session.url)
}
