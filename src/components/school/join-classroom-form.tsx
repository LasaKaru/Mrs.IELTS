'use client'

import { useActionState } from 'react'

import { joinClassroomAction } from '@/actions/classrooms'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ActionResult } from '@/lib/validation'

export function JoinClassroomForm() {
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(
    joinClassroomAction,
    null,
  )

  return (
    <form action={formAction} className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="joinCode">Classroom join code</Label>
        <Input id="joinCode" name="joinCode" placeholder="K7QX-2MNP" className="uppercase" required />
      </div>
      {state && !state.ok && (
        <p role="alert" className="text-sm text-red-600">{state.error}</p>
      )}
      {state?.ok && <p role="status" className="text-sm text-emerald-600">{state.message}</p>}
      <Button type="submit" variant="secondary" disabled={pending} className="w-full">
        {pending ? 'Joining…' : 'Join classroom'}
      </Button>
    </form>
  )
}
