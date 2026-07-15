import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayload } from 'payload'

import config from '@payload-config'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const metadata: Metadata = { title: 'Verify your email' }

/** Email verification landing page — /verify?token=… */
export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams

  let verified = false
  if (token) {
    try {
      const payload = await getPayload({ config })
      verified = await payload.verifyEmail({ collection: 'users', token })
    } catch {
      verified = false
    }
  }

  return (
    <div className="container flex min-h-[60vh] items-center justify-center py-12">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <CardTitle>{verified ? 'Email verified 🎉' : 'Verification failed'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {verified
              ? 'Your account is active. Log in to start learning.'
              : 'This verification link is invalid or has expired. Try registering again or contact support.'}
          </p>
          <Link href={verified ? '/login' : '/register'}>
            <Button className="w-full">{verified ? 'Log in' : 'Back to registration'}</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
