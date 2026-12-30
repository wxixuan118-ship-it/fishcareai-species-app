/**
 * Species profiles that nginx serves as pre-rendered HTML from the main website
 * repo (fishcareai-website/nginx.conf, "BEGIN species deep pages"). They never
 * pass through this app, and their DB rows can be missing or unpublished while
 * the URL still returns 200 — so the sitemap and any "is this page live?" check
 * has to know about them explicitly.
 *
 * Keep in sync with the `location = /species/<slug>` blocks in nginx.conf.
 * 2026-11-30: sitemap only listed published DB rows, which silently dropped
 * iridescent-shark, mudskipper, motoro-stingray, golden-orfe, flying-fox,
 * altum-angelfish, orange-chromide and demasoni — the three highest-traffic
 * profiles on the site among them.
 */
export const STATIC_SPECIES_SLUGS: readonly string[] = [
  'altum-angelfish',
  'archer-fish',
  'badis',
  'betta-fish',
  'black-neon-tetra',
  'blind-cave-tetra',
  'bolivian-ram',
  'bristlenose-pleco',
  'congo-tetra',
  'demasoni',
  'emerald-catfish',
  'fairy-cichlid',
  'flying-fox',
  'forktail-rainbowfish',
  'four-eyed-fish',
  'giant-gourami',
  'golden-orfe',
  'goldfish',
  'honey-gourami',
  'iridescent-shark',
  'keyhole-cichlid',
  'molly',
  'motoro-stingray',
  'mudskipper',
  'orange-chromide',
  'peacock-spiny-eel',
  'pristella-tetra',
  'three-spot-gourami',
  'upside-down-catfish',
  'zebra-loach',
]

/** Bump when the static pages are regenerated. */
export const STATIC_SPECIES_LASTMOD = new Date('2026-11-30')

export interface StaticSpeciesCard {
  slug: string
  name: string
  scientific: string
  family: string
}

/**
 * The statically served profiles that have no species row at all, so the A–Z
 * index (which reads the table) silently omitted them — including the three
 * highest-traffic profiles on the site. They get their own list on /species
 * rather than being injected into the grid, because the grid prints water type
 * and difficulty badges and neither is available for a page that is not in the
 * database.
 */
export const STATIC_SPECIES_CARDS: readonly StaticSpeciesCard[] = [
  { slug: 'altum-angelfish',   name: 'Altum Angelfish',   scientific: 'Pterophyllum altum',              family: 'Cichlidae' },
  { slug: 'demasoni',          name: 'Demasoni Cichlid',  scientific: 'Chindongo demasoni',              family: 'Cichlidae' },
  { slug: 'flying-fox',        name: 'Flying Fox',        scientific: 'Epalzeorhynchos kalopterum',      family: 'Cyprinidae' },
  { slug: 'golden-orfe',       name: 'Golden Orfe',       scientific: 'Leuciscus idus',                  family: 'Leuciscidae' },
  { slug: 'iridescent-shark',  name: 'Iridescent Shark',  scientific: 'Pangasianodon hypophthalmus',     family: 'Pangasiidae' },
  { slug: 'motoro-stingray',   name: 'Motoro Stingray',   scientific: 'Potamotrygon motoro',             family: 'Potamotrygonidae' },
  { slug: 'mudskipper',        name: 'Mudskipper',        scientific: 'Periophthalmus barbarus',         family: 'Oxudercidae' },
  { slug: 'orange-chromide',   name: 'Orange Chromide',   scientific: 'Pseudetroplus maculatus',         family: 'Cichlidae' },
]
