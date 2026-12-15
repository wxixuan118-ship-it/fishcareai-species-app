import type {
  Species,
  SpeciesBehavior,
  SpeciesEnvironment,
  SpeciesPhysical,
  SpeciesSections,
} from '@/types/species'

/**
 * Sourced corrections for species rows whose generated DB values are wrong.
 * Applied wherever a species row is loaded, so the profile, the A–Z index and
 * the fish-health pages all show the same facts. Fields not listed here keep
 * their DB value. Every changed figure must be supported by `sources` or, where
 * a source gives none (lifespan), match the figure used elsewhere on the site.
 */
interface SpeciesCorrection {
  difficulty_level?: Species['difficulty_level']
  physical?: Partial<SpeciesPhysical>
  behavior?: Partial<SpeciesBehavior>
  environment?: Partial<SpeciesEnvironment>
  sections?: Partial<SpeciesSections>
  /** Replaces the generic "floor for one adult" paragraph under "Tank size". */
  tankNote: string
  sources: { label: string; href: string }[]
  updated_at: string
}

const CORRECTIONS: Record<string, SpeciesCorrection> = {
  'chili-rasbora': {
    difficulty_level: 'intermediate',
    physical: {
      size_cm: '2 cm (0.8 in) standard length',
      color: 'bright red; dominant males show the most intense colour',
    },
    behavior: {
      temperament: 'very peaceful, timid schooling fish',
      aggression_level: 'low',
      schooling: true,
      notes: 'Keep at least 8–10 together. Best kept alone or with other very small, peaceful species.',
    },
    environment: { temp_min_c: 20, temp_max_c: 28, ph_min: 4, ph_max: 7, hardness_dgh: '1–10 dGH' },
    sections: {
      overview:
        'The chili rasbora (Boraras brigittae), also called the mosquito rasbora, is a tiny red cyprinid from southwestern Borneo. Adults reach about 2 cm (0.8 in) in standard length, which excludes the tail fin. It is very peaceful but timid, and should be kept in a group of at least 8–10. It does best in a mature, densely planted tank with soft, acidic water and gentle filtration.',
      habitat:
        'The chili rasbora appears to be endemic to southwestern Borneo, in the Indonesian province of Kalimantan. It lives in blackwater streams and pools linked to forest peat swamps. Tannins from fallen leaves stain the water brown, and the water is very soft and acidic, with a pH as low as 4.0. Dense vegetation and the forest canopy keep these habitats dimly lit.',
      appearance:
        'Chili rasboras are slender fish that reach about 2 cm (0.8 in) in standard length. They are brighter and more uniformly red than the similar Boraras urophthalmoides, and lack its distinct dark blotch at the base of the tail. Males are usually more colourful, and dominant males show the most intense red. Mature females are rounder-bellied and often a little larger than males.',
      behavior_detail:
        'Chili rasboras are peaceful schooling fish. In a group of at least 8–10 they are less nervous, and males show their best colours as they compete for females. Because they are so small and timid, they do best alone or with other tiny, peaceful species such as pygmy corydoras, Otocinclus and dwarf shrimp. In the wild they eat zooplankton and tiny insects. In the aquarium, offer small live or frozen foods such as Daphnia and Artemia, plus flakes and granules small enough for their mouths.',
      interesting_facts: [
        'The genus name Boraras is an anagram of Rasbora. It refers to the reversed ratio of abdominal to tail vertebrae in these fish.',
        'Boraras urophthalmoides is often sold under the chili rasbora name.',
        'Chili rasboras scatter their eggs continuously and do not care for their young.',
      ],
    },
    tankNote:
      'Our stocking calculator gives 5 gallons (about 20 L) as the minimum for a small group. Seriously Fish recommends a base of at least 45 × 30 cm (18 × 12 in), about 41 L (11 gal), because dominant males hold small territories when spawning. A 10 gallon tank gives a group of 8–10 more room. Add them only to a mature tank, because they react badly to swings in water chemistry.',
    sources: [
      { label: 'Seriously Fish: Boraras brigittae', href: 'https://www.seriouslyfish.com/species/boraras-brigittae/' },
      { label: 'FishBase: Boraras brigittae', href: 'https://www.fishbase.se/summary/Boraras-brigittae.html' },
    ],
    updated_at: '2026-12-15T00:00:00.000Z',
  },

  'ember-tetra': {
    physical: {
      size_cm: 'Up to 2 cm (0.8 in) standard length',
      lifespan_years: '2–4 years',
      color: 'orange-red; adult males are more intensely coloured',
    },
    behavior: {
      temperament: 'very peaceful schooling fish',
      schooling: true,
      notes: 'Keep at least 8–10 together. Avoid boisterous or much larger tank mates.',
    },
    environment: { min_tank_liters: 38, ph_min: 5.5, ph_max: 7, hardness_dgh: '1–8' },
    sections: {
      overview:
        'The ember tetra (Hyphessobrycon amandae) is a tiny orange-red tetra from the Araguaia River basin in Brazil. Adults reach about 2 cm (0.8 in) in standard length, which excludes the tail fin. It is peaceful and should be kept in a group of at least 8–10. A heavily planted tank with gentle filtration suits it well.',
      habitat:
        'The ember tetra was described from the Rio das Mortes, a tributary of the Araguaia River in Mato Grosso, Brazil. Its full range within the Araguaia system is unclear. Little has been recorded about its habitat, but it probably lives in small tributaries, backwaters and oxbow lakes rather than in main river channels.',
      appearance:
        'Ember tetras are small, orange-red fish that reach about 2 cm (0.8 in) in standard length. Adult males are more intensely coloured, especially when ready to spawn. Females have noticeably rounder bodies.',
      behavior_detail:
        'Ember tetras are peaceful and form schools. In a group of at least 8–10 they are less shy and show more natural behaviour. They usually swim in the middle and upper parts of the tank and do not compete well with boisterous or much larger fish.',
      interesting_facts: [
        'Other trade names include Amanda\'s tetra, red tetra and fire tetra.',
        'They scatter their eggs and do not care for their young.',
        'In a mature aquarium, a few fry may appear without any special breeding setup.',
      ],
    },
    tankNote:
      'Plan for at least 10 gallons (38 L) for a group of 8 or more. Seriously Fish suggests a tank base of at least 45 × 30 cm (18 × 12 in), which it lists at about 41 L (11 gal). It also recommends buying at least 8–10 fish.',
    sources: [
      { label: 'Seriously Fish: Hyphessobrycon amandae', href: 'https://seriouslyfish.com/species/hyphessobrycon-amandae' },
      { label: 'FishBase: Hyphessobrycon amandae', href: 'https://www.fishbase.se/summary/12376' },
    ],
    updated_at: '2026-12-01T00:00:00.000Z',
  },

  'featherfin-catfish': {
    difficulty_level: 'intermediate',
    physical: {
      size_cm: 'Up to 30 cm (12 in) standard length',
      lifespan_years: '15+ years',
      color: 'juveniles have a net-like pattern; adults are brown with dark spots',
    },
    behavior: {
      temperament: 'can become territorial, especially with other Synodontis',
      notes: 'Not suited to a general community tank because of its adult size. Do not keep it with fish small enough to eat.',
    },
    sections: {
      overview:
        'The featherfin catfish (Synodontis eupterus), also called the featherfin squeaker, is a large African catfish named for the long extensions on its dorsal fin. It is often sold at 1–3 in (2.5–7.5 cm) but can reach 30 cm (12 in) in standard length, which excludes the tail fin. It can live for more than 15 years in an aquarium, so plan for its adult size before you buy one.',
      habitat:
        'The featherfin catfish lives in the White Nile, Niger, Volta, Chad, Kwa Ibo and Cross river basins in Africa. It is found over muddy bottoms and sometimes over rocks.',
      appearance:
        'Juveniles have a net-like pattern and are often sold as Synodontis "Network". As they mature, the pattern breaks up into spots and the dorsal fin develops long, feathery extensions. The "feather" is the dorsal fin, not the anal fin. Adults can reach 30 cm (12 in) in standard length.',
      behavior_detail:
        'The featherfin catfish can become territorial as it matures, especially towards other Synodontis catfish. Give each fish its own shelter, such as rocks, driftwood or roots. It may eat small tank mates. Suitable companions include robust cichlids and larger rasboras and barbs.',
      interesting_facts: [
        'The long extensions on its dorsal fin develop as the fish matures.',
        'FishBase notes that this species can swim upside down.',
        'Many young fish in the trade come from commercial farms that use hormone injections for breeding.',
      ],
    },
    tankNote:
      'Our minimum is 200 L (53 gal), with a tank at least 120 cm (48 in) long. Seriously Fish lists 120 × 30 cm (48 × 12 in) as the base size. A small juvenile can grow to 30 cm (12 in), so a group needs a larger tank and a separate shelter for each fish.',
    sources: [
      { label: 'Seriously Fish: Synodontis eupterus', href: 'https://www.seriouslyfish.com/species/synodontis-eupterus/' },
      { label: 'FishBase: Synodontis eupterus', href: 'https://www.fishbase.se/summary/9559' },
    ],
    updated_at: '2026-12-01T00:00:00.000Z',
  },

  'swordtail': {
    physical: {
      size_cm: 'Males up to 14 cm (5.5 in); females up to 16 cm (6.3 in), maximum total length',
    },
    behavior: {
      temperament: 'peaceful with other species; males may fight each other',
      notes: 'Keep the tank covered because swordtails jump. In mixed groups, keep at least three females per male.',
    },
    sections: {
      overview:
        'The green swordtail (Xiphophorus hellerii) is an active livebearer from Mexico and Central America. FishBase lists maximum total lengths of 14 cm (5.5 in) for males and 16 cm (6.3 in) for females. Males are usually smaller than females and have a sword-like extension on the lower tail fin. Give them a long, covered tank with neutral to alkaline water.',
      habitat:
        'Green swordtails are native to southeastern Mexico, Guatemala, Belize and northwestern Honduras. Their habitats include fast-flowing streams, springs, ditches, ponds and rivers. Populations elsewhere, including those in Martinique, Réunion and Australia, were introduced.',
      appearance:
        'Maximum total length is 14 cm (5.5 in) for males and 16 cm (6.3 in) for females. Adult males are usually smaller and have a gonopodium and a sword-like extension on the lower tail fin. In some ornamental strains, females can also have extended fins.',
      behavior_detail:
        'Green swordtails are active and should be kept in a group, although they do not form tight schools. Males in confined spaces often compete for rank. In mixed groups, keeping at least three females per male helps to reduce harassment.',
      interesting_facts: [
        'Females can store viable sperm for months.',
        'Females can show preferences for traits such as sword length, colour pattern and body size.',
        'Many ornamental strains come from crosses with other Xiphophorus species, particularly X. maculatus and X. variatus.',
      ],
    },
    tankNote:
      'For long-term care, plan for about 110 L (29 gal) and a tank 120 cm (48 in) long. Seriously Fish recommends a base of at least 120 × 30 cm (48 × 12 in), or about 108 L. Our swordtail guide gives 20 gallons as the practical minimum for a small group. The larger size gives these active fish more room to swim.',
    sources: [
      { label: 'Seriously Fish: Xiphophorus hellerii', href: 'https://www.seriouslyfish.com/species/xiphophorus-hellerii/' },
      { label: 'FishBase: Xiphophorus hellerii', href: 'https://www.fishbase.se/summary/3231' },
    ],
    updated_at: '2026-12-01T00:00:00.000Z',
  },
}

export function correctionFor(slug: string): SpeciesCorrection | null {
  return Object.prototype.hasOwnProperty.call(CORRECTIONS, slug) ? CORRECTIONS[slug] : null
}

const JSON_FIELDS = ['physical', 'behavior', 'environment', 'sections'] as const

/**
 * Returns the row with its corrections merged in. Queries select different
 * columns, so only the columns that were selected are changed.
 */
export function applySpeciesCorrections<T extends { slug: string }>(row: T): T {
  const fix = correctionFor(row.slug)
  if (!fix) return row

  const out: Record<string, unknown> = { ...row }
  for (const field of JSON_FIELDS) {
    if (field in out && fix[field]) {
      out[field] = { ...((out[field] as object | null) ?? {}), ...fix[field] }
    }
  }
  if ('difficulty_level' in out && fix.difficulty_level) out.difficulty_level = fix.difficulty_level
  if ('updated_at' in out) out.updated_at = fix.updated_at
  return out as T
}
