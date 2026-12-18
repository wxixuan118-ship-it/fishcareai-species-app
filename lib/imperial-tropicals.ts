import data from './imperial-products.json'

export interface ImperialProduct { name: string; handle: string }

/** Set to false to take every Imperial Tropicals box off the site. */
const ENABLED = true

const STORE = 'https://imperialtropicals.com'
const CODE = 'FISHCAREAI'
const AFFILIATE_ID = '34'

/**
 * Product pages only, hand-matched by scientific name. Stock changes, so
 * lib/imperial-products.json has to be refreshed when the store's list is.
 */
export function imperialProductsFor(slug: string): ImperialProduct[] {
  if (!ENABLED) return []
  return (data.species as Record<string, ImperialProduct[]>)[slug] ?? []
}

/** Applies the 5% reader discount, then lands on the product with our affiliate ID. */
export function imperialLink(handle: string): string {
  const query = new URLSearchParams({
    redirect: `/products/${handle}?aff=${AFFILIATE_ID}`,
    aff: AFFILIATE_ID,
  })
  return `${STORE}/discount/${CODE}?${query}`
}
