import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayload } from 'payload'

import config from '@payload-config'
import { PostForm } from '@/components/community/post-form'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getCurrentUser } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Community — questions, answers & tips',
  description:
    'Ask IELTS questions, share practice answers and tips. Every post is human-moderated for quality.',
}

const TYPE_LABEL: Record<string, string> = {
  question: 'Question',
  'practice-answer': 'Practice answer',
  tip: 'Tip',
}

export default async function CommunityPage() {
  const payload = await getPayload({ config })
  const user = await getCurrentUser()

  // Approved posts for everyone + the user's own pending/rejected posts.
  const [approved, mine] = await Promise.all([
    payload.find({
      collection: 'posts',
      where: { status: { equals: 'approved' } },
      sort: '-publishedAt',
      depth: 1,
      limit: 30,
      overrideAccess: false,
      user: user ?? undefined,
    }),
    user
      ? payload.find({
          collection: 'posts',
          where: {
            and: [{ author: { equals: user.id } }, { status: { not_equals: 'approved' } }],
          },
          sort: '-createdAt',
          limit: 10,
          overrideAccess: false,
          user,
        })
      : Promise.resolve(null),
  ])

  return (
    <div className="container grid gap-10 py-12 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <h1 className="text-3xl font-bold">Community</h1>
        <p className="mt-2 text-muted-foreground">
          Real questions and answers from IELTS aspirants worldwide — moderated for quality.
        </p>

        {mine && mine.docs.length > 0 && (
          <div className="mt-6 space-y-2">
            <h2 className="text-sm font-semibold text-muted-foreground">Your posts in review</h2>
            {mine.docs.map((post) => (
              <div key={post.id} className="flex items-center justify-between rounded-lg border bg-slate-50 px-4 py-2 text-sm">
                <span className="truncate">{post.title}</span>
                <Badge variant={post.status === 'rejected' ? 'destructive' : 'warning'}>
                  {post.status === 'rejected'
                    ? `Rejected${post.reviewNote ? ` — ${post.reviewNote}` : ''}`
                    : 'Pending review'}
                </Badge>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 space-y-4">
          {approved.docs.length === 0 ? (
            <p className="text-muted-foreground">No posts yet — be the first to share!</p>
          ) : (
            approved.docs.map((post) => {
              const author = typeof post.author === 'object' ? post.author : null
              return (
                <Card key={post.id}>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{TYPE_LABEL[post.type] ?? post.type}</Badge>
                      <span className="text-xs text-muted-foreground">
                        by {author?.name ?? 'Member'}
                        {post.publishedAt
                          ? ` · ${new Date(post.publishedAt).toLocaleDateString()}`
                          : ''}
                      </span>
                    </div>
                    <CardTitle className="text-lg">{post.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="whitespace-pre-line text-sm text-slate-700">{post.content}</p>
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>
      </div>

      <div>
        <Card className="sticky top-24">
          <CardHeader>
            <CardTitle>Share with the community</CardTitle>
            <CardDescription>Ask a question, post a practice answer or share a tip.</CardDescription>
          </CardHeader>
          <CardContent>
            {user ? (
              <PostForm />
            ) : (
              <div className="text-center">
                <p className="mb-4 text-sm text-muted-foreground">Log in to join the conversation.</p>
                <Link href="/login">
                  <Button className="w-full">Log in</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
