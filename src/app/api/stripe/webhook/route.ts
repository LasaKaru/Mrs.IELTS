import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import type Stripe from 'stripe'

import config from '@payload-config'
import { stripe } from '@/lib/stripe'

/**
 * Stripe webhook — the single source of truth for subscription status.
 *
 * SECURITY
 * ────────
 * 1. Signature verification with STRIPE_WEBHOOK_SECRET (rejects forgeries).
 * 2. All DB writes use the Local API with overrideAccess — allowed here and
 *    only here, because the request is cryptographically proven to be Stripe.
 *
 * Local testing:
 *   stripe listen --forward-to localhost:3000/api/stripe/webhook
 */
export async function POST(req: Request): Promise<NextResponse> {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!secret) return NextResponse.json({ error: 'Webhook not configured' }, { status: 500 })

  const signature = req.headers.get('stripe-signature')
  if (!signature) return NextResponse.json({ error: 'Missing signature' }, { status: 400 })

  let event: Stripe.Event
  try {
    const body = await req.text() // raw body required for signature check
    event = stripe.webhooks.constructEvent(body, signature, secret)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const payload = await getPayload({ config })

  try {
    switch (event.type) {
      // Checkout finished — premium subscription or donation.
      case 'checkout.session.completed': {
        const session = event.data.object

        if (session.metadata?.kind === 'donation') {
          await payload.create({
            collection: 'donations',
            data: {
              amount: session.amount_total ?? 0,
              currency: session.currency ?? 'usd',
              donationType:
                session.metadata.donationType === 'recurring' ? 'recurring' : 'one_time',
              donor: session.metadata.userId ? Number(session.metadata.userId) : undefined,
              donorEmail: session.customer_details?.email ?? undefined,
              stripeSessionID: session.id,
            },
            overrideAccess: true,
          })
          break
        }

        // Premium subscription activated.
        const userId = session.client_reference_id ?? session.metadata?.userId
        if (userId) {
          await payload.update({
            collection: 'users',
            id: Number(userId),
            data: {
              subscriptionStatus: 'premium',
              stripeCustomerID:
                typeof session.customer === 'string' ? session.customer : session.customer?.id,
              stripeSubscriptionID:
                typeof session.subscription === 'string'
                  ? session.subscription
                  : session.subscription?.id,
            },
            overrideAccess: true,
          })
        }
        break
      }

      // Subscription lifecycle → keep user status in sync.
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object
        const customerId =
          typeof subscription.customer === 'string'
            ? subscription.customer
            : subscription.customer.id

        const users = await payload.find({
          collection: 'users',
          where: { stripeCustomerID: { equals: customerId } },
          limit: 1,
          overrideAccess: true,
        })
        const user = users.docs[0]
        if (!user) break

        const status =
          subscription.status === 'active' || subscription.status === 'trialing'
            ? 'premium'
            : subscription.status === 'past_due' || subscription.status === 'unpaid'
              ? 'past_due'
              : 'canceled'

        await payload.update({
          collection: 'users',
          id: user.id,
          data: {
            subscriptionStatus: status,
            stripeSubscriptionID: subscription.id,
          },
          overrideAccess: true,
        })
        break
      }

      // Payment failed — flag so the admin dashboard can follow up.
      case 'invoice.payment_failed': {
        const invoice = event.data.object
        const customerId =
          typeof invoice.customer === 'string' ? invoice.customer : invoice.customer?.id
        if (!customerId) break

        const users = await payload.find({
          collection: 'users',
          where: { stripeCustomerID: { equals: customerId } },
          limit: 1,
          overrideAccess: true,
        })
        if (users.docs[0]) {
          await payload.update({
            collection: 'users',
            id: users.docs[0].id,
            data: { subscriptionStatus: 'past_due' },
            overrideAccess: true,
          })
        }
        break
      }

      default:
        // Unhandled event types are acknowledged and ignored.
        break
    }
  } catch (err) {
    payload.logger.error({ err, eventType: event.type }, 'Stripe webhook processing failed')
    // 500 → Stripe retries with backoff.
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
