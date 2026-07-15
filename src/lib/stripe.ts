import 'server-only'

import Stripe from 'stripe'

/**
 * Server-only Stripe client. The secret key never reaches the browser.
 * Use test-mode keys (sk_test_…) during development.
 */
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? '', {
  apiVersion: '2025-02-24.acacia',
  typescript: true,
})

export const PREMIUM_PRICES = {
  monthly: process.env.STRIPE_PRICE_PREMIUM_MONTHLY ?? '',
  yearly: process.env.STRIPE_PRICE_PREMIUM_YEARLY ?? '',
} as const

export type PremiumInterval = keyof typeof PREMIUM_PRICES
