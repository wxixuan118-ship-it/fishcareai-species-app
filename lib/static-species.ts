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
  'forktail-blue-eye',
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
