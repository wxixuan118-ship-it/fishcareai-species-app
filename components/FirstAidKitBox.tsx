import Script from 'next/script'

// Gumroad product: the printable Fish First-Aid Kit (our own product, not an affiliate link).
// Pilot: only the 30 fish-health pages with the most Search clicks (GSC 2026-11-18..12-15).
// Leave GUMROAD_URL empty to hide the box everywhere.
export const GUMROAD_URL = 'https://vikiwu.gumroad.com/l/fish-first-aid-kit'

const PILOT_SLUGS = new Set([
  'betta-fish-black-spots', 'cardinal-tetra-white-spots', 'betta-fish-floating',
  'betta-fish-curled-body', 'common-pleco-bloated', 'angelfish-bloated', 'platy-bloated',
  'common-pleco-losing-color', 'flowerhorn-cichlid-losing-color', 'neon-tetra-bloated',
  'oscar-bulging-eyes', 'honey-gourami-bloated', 'angelfish-white-spots',
  'flowerhorn-cichlid-cloudy-eyes', 'oscar-not-eating', 'molly-bulging-eyes',
  'bristlenose-pleco-bloated', 'oscar-bloated', 'guppy-curled-body', 'neon-tetra-white-spots',
  'rummy-nose-tetra-white-spots', 'german-blue-ram-bulging-eyes', 'angelfish-not-eating',
  'dwarf-gourami-bloated', 'oscar-white-spots', 'blood-parrot-cichlid-swimming-sideways',
  'goldfish-black-spots', 'blood-parrot-cichlid-pale-color', 'platy-aggressive',
  'platy-losing-color',
])

export function showFirstAidKit(slug: string, waterType?: string | null): boolean {
  return Boolean(GUMROAD_URL) && PILOT_SLUGS.has(slug) && waterType !== 'saltwater'
}

export default function FirstAidKitBox({ slug }: { slug: string }) {
  const href = `${GUMROAD_URL}?wanted=true&utm_source=fishcareai&utm_medium=fish-health&utm_content=${encodeURIComponent(slug)}`
  return (
    <>
      <div
        className="cta-box"
        data-product="fish-first-aid-kit"
        style={{ background: 'linear-gradient(135deg, #10324A, #0B7A85)', margin: '22px 0' }}
      >
        <h3>🩹 Fish sick right now?</h3>
        <p>
          Get the printable <strong>Fish First-Aid Kit</strong>: a symptom finder for 17 common signs,
          a water test chart, hospital tank setup and a 14-day recovery log. 20 pages, $9, instant PDF.
        </p>
        <a className="btn" href={href}>
          Get the kit →
        </a>
        <p style={{ fontSize: '0.74rem', margin: '10px 0 0', opacity: 0.8 }}>
          Made by FishCare AI. Checkout by Gumroad; 14-day refund.
        </p>
      </div>
      <Script src="https://gumroad.com/js/gumroad.js" strategy="lazyOnload" />
    </>
  )
}
