import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Terms of service' }

/**
 * ⚠️ PLACEHOLDER — replace with real, reviewed terms before launch. Must cover:
 * acceptable use, user-generated content license & moderation, refunds and
 * cancellation for premium, donations (non-refundable, not tax-advice), age
 * policy (13+/16+ with parental consent where required), and liability limits.
 */
export default function TermsPage() {
  return (
    <div className="container max-w-3xl py-16">
      <h1 className="text-3xl font-bold">Terms of service</h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
        <p>
          <strong>This is a placeholder.</strong> Key points the real terms must include:
          community posts are moderated and may be rejected; premium subscriptions renew until
          canceled via the Stripe customer portal; original content only (no official
          Cambridge/IELTS papers — copyright); volunteer teachers agree to a code of conduct.
        </p>
      </div>
    </div>
  )
}
