import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Privacy policy' }

/**
 * ⚠️ PLACEHOLDER — replace with a real, lawyer-reviewed privacy policy before
 * launch (Termly or similar generator is a good starting point). GDPR/CCPA
 * compliance matters even without EU/CA targeting because users are global.
 */
export default function PrivacyPage() {
  return (
    <div className="container max-w-3xl py-16">
      <h1 className="text-3xl font-bold">Privacy policy</h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
        <p>
          <strong>This is a placeholder.</strong> Before launch, publish a complete policy
          covering: what data we collect (account, assessment results, submissions, payment
          metadata), why we collect it, how long we keep it, third parties (Stripe, Resend,
          hosting), cookie usage, and how users can export or delete their data.
        </p>
        <p>
          Principles baked into the platform already: student marks and submissions are only
          visible to the student, their teacher and admins; payments are processed by Stripe
          (we never store card numbers); accounts can be deleted on request.
        </p>
      </div>
    </div>
  )
}
