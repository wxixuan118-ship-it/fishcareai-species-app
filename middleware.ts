import { NextResponse, type NextRequest } from 'next/server'
import { mergedSymptomHub } from '@/lib/health-merge'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fishcareai.com'

// Merged generic-symptom pages (lib/health-merge.ts) 301 to their species hub
// here, before the page route runs. The page route also calls
// permanentRedirect(), but on an ISR-cached response Next 14 drops the
// Location header: the 2026-12-08 crawl found ~1 in 6 merged URLs answering
// 308 with no target, which Google treats as a broken redirect.
export function middleware(request: NextRequest) {
  const slug = request.nextUrl.pathname.slice('/fish-health/'.length)
  const hub = mergedSymptomHub(slug)
  if (!hub) return NextResponse.next()
  // Absolute on the public host: behind nginx the request Host is the
  // anysites origin, which must never leak into a Location header.
  return NextResponse.redirect(new URL(hub, SITE_URL), 301)
}

export const config = {
  // Next 14 compiles a bare '/fish-health/:slug' matcher to a regex that only
  // matches '/fish-health' itself, so match the subtree and let
  // mergedSymptomHub() reject everything else (/fish-health/fish/<slug> etc.).
  matcher: '/fish-health/:path*',
}
