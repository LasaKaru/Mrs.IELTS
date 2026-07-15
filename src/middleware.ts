import { NextResponse, type NextRequest } from 'next/server'

/**
 * Edge middleware — FIRST line of defense only (fast redirect UX for
 * logged-out visitors). It checks cookie *presence*, not validity.
 *
 * The REAL authorization happens server-side:
 *   • requireUser / requireRole / requirePremium in layouts & pages
 *   • Payload collection access control on every read/write
 * Never add trust-sensitive logic here.
 */
const PROTECTED_PREFIXES = ['/dashboard', '/onboarding', '/classrooms']

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl

  const needsAuth = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  if (needsAuth && !request.cookies.has('payload-token')) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/onboarding/:path*', '/classrooms/:path*'],
}
