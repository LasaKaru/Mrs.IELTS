'use client'

import { useActionState } from 'react'

import { createPostAction } from '@/actions/posts'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { ActionResult } from '@/lib/validation'

export function PostForm() {
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(
    createPostAction,
    null,
  )

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="post-title">Title</Label>
        <Input id="post-title" name="title" placeholder="How do I improve Task 1 coherence?" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="post-type">Type</Label>
        <select
          id="post-type"
          name="type"
          defaultValue="question"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="question">Question</option>
          <option value="practice-answer">Practice answer (for feedback)</option>
          <option value="tip">Tip / Resource</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="post-content">Content</Label>
        <Textarea id="post-content" name="content" rows={6} required placeholder="Write your post…" />
      </div>

      {state && !state.ok && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      {state?.ok && <p role="status" className="text-sm text-emerald-600">{state.message}</p>}

      <Button type="submit" disabled={pending}>
        {pending ? 'Submitting…' : 'Submit for review'}
      </Button>
      <p className="text-xs text-muted-foreground">
        Posts are reviewed by our moderators before going live — usually within 24 hours.
      </p>
    </form>
  )
}
