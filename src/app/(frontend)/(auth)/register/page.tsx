import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { RegisterForm } from '@/components/auth/register-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getCurrentUser } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Create your free account',
  description: 'Join Mrs.IELTS as a student or volunteer teacher — free forever.',
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>
}) {
  const user = await getCurrentUser()
  if (user) redirect('/dashboard')

  const params = await searchParams
  const defaultRole = params.role === 'teacher' ? 'teacher' : 'student'

  return (
    <div className="container flex min-h-[70vh] items-center justify-center py-12">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Join Mrs.IELTS</CardTitle>
          <CardDescription>
            Free forever. No credit card. Just better English every day.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RegisterForm defaultRole={defaultRole} />
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-medium text-primary hover:underline">
              Log in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
