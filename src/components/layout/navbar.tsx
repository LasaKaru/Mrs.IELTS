'use client'

import { GraduationCap, Menu, X } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

import { Button } from '@/components/ui/button'

const NAV_LINKS = [
  { href: '/lessons', label: 'Lessons' },
  { href: '/community', label: 'Community' },
  { href: '/classrooms', label: 'Classrooms' },
  { href: '/pricing', label: 'Premium' },
  { href: '/donate', label: 'Donate ❤️' },
]

type NavbarProps = {
  user: { name: string; role: string } | null
}

export function Navbar({ user }: NavbarProps) {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-primary" aria-label="Mrs.IELTS home">
          <GraduationCap className="h-7 w-7" aria-hidden />
          <span className="text-lg">Mrs.IELTS</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <Link href="/dashboard">
              <Button>Dashboard</Button>
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-primary">
                Log in
              </Link>
              <Link href="/register">
                <Button>Start free</Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
        </button>
      </div>

      {open && (
        <nav className="border-t bg-white px-4 pb-4 md:hidden" aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block py-3 text-sm font-medium text-muted-foreground"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-2 flex gap-3">
            {user ? (
              <Link href="/dashboard" className="w-full" onClick={() => setOpen(false)}>
                <Button className="w-full">Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href="/login" className="w-1/2" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Log in
                  </Button>
                </Link>
                <Link href="/register" className="w-1/2" onClick={() => setOpen(false)}>
                  <Button className="w-full">Start free</Button>
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}
