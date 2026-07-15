/**
 * Seed script — creates the first admin, a demo teacher/student, and a few
 * published lessons so the site isn't empty on first run.
 *
 *   npm run seed
 *
 * Idempotent-ish: skips users/lessons that already exist.
 * Requires DATABASE_URI + PAYLOAD_SECRET (+ SEED_ADMIN_* recommended) in .env.
 */
import { getPayload } from 'payload'

import config from '../payload.config'

const richText = (paragraphs: string[]) => ({
  root: {
    type: 'root',
    format: '' as const,
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children: paragraphs.map((text) => ({
      type: 'paragraph',
      version: 1,
      children: [{ type: 'text', text, version: 1 }],
    })),
  },
})

async function seed() {
  const payload = await getPayload({ config })

  // ── Admin ────────────────────────────────────────────────────────────────
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@mrsielts.com'
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'change-me-strong-password'

  const existingAdmin = await payload.find({
    collection: 'users',
    where: { email: { equals: adminEmail } },
    limit: 1,
    overrideAccess: true,
  })
  if (existingAdmin.totalDocs === 0) {
    await payload.create({
      collection: 'users',
      data: {
        name: 'Platform Admin',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        _verified: true, // seed users skip email verification
      },
      overrideAccess: true,
    })
    payload.logger.info(`✔ Admin created: ${adminEmail}`)
  } else {
    payload.logger.info('• Admin already exists — skipping')
  }

  // ── Demo teacher & student (dev convenience) ────────────────────────────
  const demoUsers = [
    {
      name: 'Demo Teacher',
      email: 'teacher@mrsielts.com',
      password: 'demo-teacher-pass1',
      role: 'teacher' as const,
      teacherProfile: {
        bio: 'Native English speaker, CELTA-certified, 5 years of IELTS coaching.',
        qualifications: 'CELTA, IELTS 9.0',
        approved: true,
      },
      _verified: true,
    },
    {
      name: 'Demo Student',
      email: 'student@mrsielts.com',
      password: 'demo-student-pass1',
      role: 'student' as const,
      _verified: true,
    },
  ]
  for (const demoUser of demoUsers) {
    const exists = await payload.find({
      collection: 'users',
      where: { email: { equals: demoUser.email } },
      limit: 1,
      overrideAccess: true,
    })
    if (exists.totalDocs === 0) {
      await payload.create({ collection: 'users', data: demoUser, overrideAccess: true })
      payload.logger.info(`✔ Created ${demoUser.role}: ${demoUser.email}`)
    }
  }

  // ── Sample lessons ───────────────────────────────────────────────────────
  const lessons = [
    {
      title: 'IELTS Writing Task 2: The Band 7 Essay Skeleton',
      slug: 'writing-task-2-band-7-skeleton',
      excerpt:
        'The 4-paragraph structure that examiners reward: position, two body paragraphs with ONE developed idea each, and a conclusion that adds nothing new.',
      skill: 'writing' as const,
      level: 'band-6-7' as const,
      visibility: 'free' as const,
      content: richText([
        'Most candidates lose marks not because of grammar, but because of structure. Task Response and Coherence & Cohesion are half your score — and both are structural.',
        'Paragraph 1: paraphrase the question and state your position clearly. Paragraph 2 and 3: ONE idea each, explained, then supported with a specific example. Paragraph 4: restate your position in different words.',
        'Practice: take any Task 2 question and write only the four topic sentences. If a reader can follow your whole argument from those four sentences, the skeleton works.',
      ]),
    },
    {
      title: 'Daily Vocabulary: 10 Collocations for Band 7 Speaking',
      slug: 'daily-vocab-collocations-speaking',
      excerpt:
        'Natural collocations beat rare words: "heavy traffic", "bitterly disappointed", "a golden opportunity" — and how to actually use them in Part 3.',
      skill: 'vocabulary' as const,
      level: 'band-5-6' as const,
      visibility: 'free' as const,
      content: richText([
        'Examiners listen for natural word partnerships, not memorized rare words. "Do a mistake" costs you; "make a mistake" is invisible — that invisibility is fluency.',
        'Today: heavy traffic · bitterly disappointed · a golden opportunity · highly unlikely · fully aware · take responsibility · strong possibility · reach a compromise · vividly remember · widely available.',
        'Drill: answer "Describe a decision you regret" using at least four of the ten. Record yourself and count how natural they sound.',
      ]),
    },
    {
      title: 'Full Listening Mock Test 1 — with examiner commentary',
      slug: 'listening-mock-test-1',
      excerpt:
        'A complete 40-question listening mock with answer explanations, distractor analysis and a band converter. Premium members get the full test and commentary.',
      skill: 'listening' as const,
      level: 'band-6-7' as const,
      visibility: 'premium' as const,
      content: richText([
        'Section 1 transcript and all 40 questions follow, with commentary on every distractor — why the wrong answers were tempting and what signal words gave away the right one.',
        'This premium mock is one of the ways we fund the free daily lessons. Thank you for supporting the mission!',
      ]),
    },
  ]

  for (const lesson of lessons) {
    const exists = await payload.find({
      collection: 'lessons',
      where: { slug: { equals: lesson.slug } },
      limit: 1,
      overrideAccess: true,
    })
    if (exists.totalDocs === 0) {
      await payload.create({
        collection: 'lessons',
        data: { ...lesson, status: 'published', publishedAt: new Date().toISOString() },
        overrideAccess: true,
      })
      payload.logger.info(`✔ Lesson: ${lesson.slug}`)
    }
  }

  payload.logger.info('🌱 Seed complete.')
  process.exit(0)
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})
