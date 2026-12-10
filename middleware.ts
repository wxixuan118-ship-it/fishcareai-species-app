import { NextResponse, type NextRequest } from 'next/server'
import { mergedSymptomHub } from '@/lib/health-merge'
import { aliasFishUrl, aliasHealthUrl, aliasSpeciesUrl } from '@/lib/consolidated'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fishcareai.com'

// Absolute on the public host: behind nginx the request Host is the
// anysites origin, which must never leak into a Location header.
const moved = (path: string) => NextResponse.redirect(new URL(path, SITE_URL), 301)

// Redirects are issued here, before the page route runs. The page routes also
// call permanentRedirect(), but on an ISR-cached response Next 14 drops the
// Location header: the 2026-12-08 crawl found ~1 in 6 merged URLs answering
// 308 with no target, which Google treats as a broken redirect.
export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/\/+$/, '')

  // 2026-12-10: duplicate species rows (lib/consolidated.ts SPECIES_ALIASES).
  // /species/<dropped> and /species/<dropped>/care-guide -> /species/<kept>.
  if (path.startsWith('/species/')) {
    const target = aliasSpeciesUrl(path.slice('/species/'.length).split('/')[0])
    return target ? moved(target) : NextResponse.next()
  }
  if (path.startsWith('/fish-health/fish/')) {
    const target = aliasFishUrl(path.slice('/fish-health/fish/'.length))
    return target ? moved(target) : NextResponse.next()
  }

  const slug = path.slice('/fish-health/'.length)
  // Alias first: a merged alias slug goes straight to the kept species, not to
  // the alias hub that would redirect a second time.
  const alias = aliasHealthUrl(slug)
  if (alias) return moved(alias)
  // Merged generic-symptom pages (lib/health-merge.ts) 301 to their species hub.
  const hub = mergedSymptomHub(slug)
  return hub ? moved(hub) : NextResponse.next()
}

export const config = {
  // Next 14 compiles a bare '/fish-health/:slug' matcher to a regex that only
  // matches '/fish-health' itself, so match the subtree and let the helpers
  // reject everything else.
  matcher: ['/fish-health/:path*', '/species/:path*'],
}
