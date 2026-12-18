import Script from 'next/script'
import { imperialLink, imperialProductsFor } from '@/lib/imperial-tropicals'

/** Affiliate box for species that Imperial Tropicals sells. Renders nothing for the rest. */
export default function ImperialTropicalsBox({ slug, name }: { slug: string; name: string }) {
  const products = imperialProductsFor(slug)
  if (products.length === 0) return null

  return (
    <>
      {/* Same card and GA4 click tracking as the affiliate boxes on the static site. */}
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" href="/assets/shop-links.css?v=20261218" />
      <aside className="shop-links" data-shop-links={`species-${slug}`} aria-label={`Where to buy ${name}`}>
        <p className="sl-heading">{name} at Imperial Tropicals</p>
        <p className="sl-note">
          <strong>Paid links.</strong> We may earn a commission if you buy, at no extra cost to you.{' '}
          <a href="/affiliate-disclosure/">How this works</a>
        </p>
        <ul>
          {products.map((product) => (
            <li key={product.handle}>
              <div>
                <strong>{product.name}</strong>
                <span>5% off with code FISHCAREAI, applied by this link. Check stock on the store page.</span>
              </div>
              <a
                href={imperialLink(product.handle)}
                target="_blank"
                rel="sponsored nofollow noopener"
                data-category={`imperial-${product.handle}`}
                aria-label={`View ${product.name} at Imperial Tropicals`}
              >
                View fish
              </a>
            </li>
          ))}
        </ul>
      </aside>
      <Script src="/assets/shop-links.js?v=20261218" strategy="afterInteractive" />
    </>
  )
}
