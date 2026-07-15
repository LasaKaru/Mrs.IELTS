import type { CollectionConfig } from 'payload'

import { isAdmin } from '@/access'

/**
 * Donations — transparent record of one-time and recurring donations.
 *
 * Created ONLY by the Stripe webhook (Local API with overrideAccess) after
 * signature verification. Admins see totals in the admin panel; the public
 * "impact" numbers on /donate are aggregated server-side without PII.
 */
export const Donations: CollectionConfig = {
  slug: 'donations',
  admin: {
    defaultColumns: ['amount', 'currency', 'donationType', 'createdAt'],
    group: 'Payments',
  },
  access: {
    read: isAdmin,
    create: () => false, // webhook-only via overrideAccess
    update: () => false,
    delete: isAdmin,
  },
  fields: [
    { name: 'amount', type: 'number', required: true, admin: { description: 'In the smallest currency unit (cents).' } },
    { name: 'currency', type: 'text', required: true, defaultValue: 'usd' },
    {
      name: 'donationType',
      type: 'select',
      required: true,
      options: [
        { label: 'One-time', value: 'one_time' },
        { label: 'Recurring', value: 'recurring' },
      ],
    },
    { name: 'donor', type: 'relationship', relationTo: 'users' },
    { name: 'donorEmail', type: 'email', admin: { description: 'For guest donations without an account.' } },
    { name: 'stripeSessionID', type: 'text', unique: true, index: true },
    { name: 'message', type: 'textarea', maxLength: 500 },
  ],
}
