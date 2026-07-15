'use client'

import { motion } from 'framer-motion'
import { GraduationCap, Users } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useActionState, useEffect, useState } from 'react'

import { registerAction } from '@/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { ActionResult } from '@/lib/validation'
import { cn } from '@/lib/utils'

const ROLES = [
  {
    value: 'student' as const,
    icon: Users,
    title: 'Student',
    text: 'Learn daily, join classrooms, track your band progress.',
  },
  {
    value: 'teacher' as const,
    icon: GraduationCap,
    title: 'Volunteer Teacher',
    text: 'Native speaker or IELTS teacher? Run free classrooms and change lives.',
  },
]

export function RegisterForm({ defaultRole = 'student' }: { defaultRole?: 'student' | 'teacher' }) {
  const router = useRouter()
  const [role, setRole] = useState<'student' | 'teacher'>(defaultRole)
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(
    registerAction,
    null,
  )

  useEffect(() => {
    if (state?.ok && state.redirectTo) router.push(state.redirectTo)
  }, [state, router])

  const fieldError = (name: string) =>
    state && !state.ok ? state.fieldErrors?.[name]?.[0] : undefined

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {/* Role selection */}
      <fieldset>
        <legend className="mb-3 text-sm font-medium">I want to join as…</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {ROLES.map((r) => (
            <motion.button
              key={r.value}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setRole(r.value)}
              aria-pressed={role === r.value}
              className={cn(
                'rounded-xl border-2 p-4 text-left transition-colors',
                role === r.value
                  ? 'border-teal-500 bg-teal-50'
                  : 'border-border hover:border-slate-300',
              )}
            >
              <r.icon
                className={cn('mb-2 h-6 w-6', role === r.value ? 'text-teal-600' : 'text-slate-400')}
                aria-hidden
              />
              <div className="font-semibold">{r.title}</div>
              <div className="mt-1 text-xs text-muted-foreground">{r.text}</div>
            </motion.button>
          ))}
        </div>
        <input type="hidden" name="role" value={role} />
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="name">Full name</Label>
        <Input id="name" name="name" autoComplete="name" required />
        {fieldError('name') && <p className="text-xs text-red-600">{fieldError('name')}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
        {fieldError('email') && <p className="text-xs text-red-600">{fieldError('email')}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" autoComplete="new-password" required />
        <p className="text-xs text-muted-foreground">At least 10 characters with a letter and a number.</p>
        {fieldError('password') && <p className="text-xs text-red-600">{fieldError('password')}</p>}
      </div>

      {/* Teacher application fields */}
      {role === 'teacher' && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="space-y-4 overflow-hidden rounded-lg border bg-slate-50 p-4"
        >
          <p className="text-xs text-muted-foreground">
            Volunteer applications are reviewed by an admin before you can create classrooms.
          </p>
          <div className="space-y-2">
            <Label htmlFor="bio">Short bio</Label>
            <Textarea id="bio" name="bio" placeholder="Tell students about yourself…" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="qualifications">Qualifications</Label>
            <Textarea
              id="qualifications"
              name="qualifications"
              placeholder="IELTS band, teaching certificates, native-speaker background…"
            />
          </div>
        </motion.div>
      )}

      {state && !state.ok && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state?.ok && state.message && (
        <p role="status" className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {state.message}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? 'Creating account…' : role === 'teacher' ? 'Apply as volunteer teacher' : 'Create free account'}
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        By joining you agree to our terms of service and privacy policy.
      </p>
    </form>
  )
}
