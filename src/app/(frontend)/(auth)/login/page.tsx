import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { LoginForm } from '@/components/auth/login-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getCurrentUser } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Log in',
  description: 'Log in to your Mrs.IELTS account.',
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>
}) {
  const user = await getCurrentUser()
  if (user) redirect('/dashboard')

  const params = await searchParams

  return (
    <div className="container flex min-h-[70vh] items-center justify-center py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Welcome back 👋</CardTitle>
          <CardDescription>Continue your IELTS journey.</CardDescription>
        </CardHeader>
        <CardContent>
          {params.registered && (
            <p className="mb-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              Account created! Please verify your email (check your inbox — or the server
              console in local development), then log in.
            </p>
          )}
          <LoginForm />
          <p className="mt-6 text-center text-sm text-muted-foreground">
            New here?{' '}
            <Link href="/register" className="font-medium text-primary hover:underline">
              Create a free account
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
