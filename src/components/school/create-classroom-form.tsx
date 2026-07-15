'use client'

import { useActionState } from 'react'

import { createClassroomAction } from '@/actions/classrooms'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { ActionResult } from '@/lib/validation'

const LEVELS = [
  { value: 'foundation', label: 'Foundation (below band 5)' },
  { value: 'band-5-6', label: 'Band 5–6' },
  { value: 'band-6-7', label: 'Band 6–7' },
  { value: 'band-7-plus', label: 'Band 7+' },
]

export function CreateClassroomForm() {
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(
    createClassroomAction,
    null,
  )

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Classroom name</Label>
        <Input id="name" name="name" placeholder="Writing Task 2 Bootcamp" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" placeholder="What will students learn?" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="level">Level</Label>
          <select
            id="level"
            name="level"
            defaultValue="band-5-6"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {LEVELS.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="maxStudents">Max students</Label>
          <Input id="maxStudents" name="maxStudents" type="number" min={1} max={200} defaultValue={25} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="schedule">Schedule (optional)</Label>
        <Input id="schedule" name="schedule" placeholder="Tue & Thu, 18:00 UTC" />
      </div>
      {state && !state.ok && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      {state?.ok && <p role="status" className="text-sm text-emerald-600">{state.message}</p>}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? 'Creating…' : 'Create classroom'}
      </Button>
    </form>
  )
}
