import type { SpeciesBrief } from '@/types/fish-health'

export interface SafetyRule {
  label: string
  level: 'caution' | 'avoid' | 'safe'
  guidance: string
}

export interface MedicationSafetyProfile {
  groupLabel: string
  summary: string
  rules: SafetyRule[]
}

function fFromC(c: number): number {
  return Math.round((c * 9) / 5 + 32)
}

function ceilingNote(species: SpeciesBrief, fallbackC: number): string {
  const maxC = typeof species.environment?.temp_max_c === 'number' && Number.isFinite(species.environment.temp_max_c)
    ? species.environment.temp_max_c
    : fallbackC
  return `${maxC}°C (${fFromC(maxC)}°F)`
}

/**
 * Derives physiology-specific medication, salt, copper, and thermal safety rules
 * from the species' taxonomy, water type, and temperature ceiling.
 * Runs across all /fish-health/[slug] pages so treatment guidance respects
 * scaleless, marine reef, labyrinth, brackish, and cool-water contraindications.
 */
export function medicationSafetyFor(
  species: SpeciesBrief,
  problemSlug: string,
): MedicationSafetyProfile {
  const name = species.common_name
  const slug = species.slug.toLowerCase()
  const fam  = (species.family ?? '').toLowerCase()
  const wt   = (species.water_type ?? 'freshwater').toLowerCase()
  const maxC = typeof species.environment?.temp_max_c === 'number' ? species.environment.temp_max_c : null
  const isParasite = /white-spot|spots-on-fins|rubbing|mucus-coating|coughing|rapid-breathing|black-spots/.test(problemSlug)

  const isScalelessMarine =
    wt === 'saltwater' &&
    (/tetraodont|diodont|muraen|ostraci/.test(fam) || /puffer|moray|boxfish|cowfish|eel/.test(slug))

  if (isScalelessMarine) {
    return {
      groupLabel: 'Scaleless Marine Species',
      summary: `${name} lacks normal protective scale overlap and lives in saltwater. Copper and harsh reef-unsafe chemicals absorb rapidly through the skin and can cause acute toxicity.`,
      rules: [
        {
          label: 'Copper treatments',
          level: 'avoid',
          guidance: `Avoid standard copper dosing on ${name}; use Tank Transfer Method (TTM) or veterinary-guided chloroquine phosphate in a bare hospital tank instead.`,
        },
        {
          label: 'Display tank & reef safety',
          level: 'avoid',
          guidance: 'Never dose antiparasitic or antibiotic medications into a display tank with live rock, corals, or invertebrates — always move the fish to a cycled bare quarantine tank.',
        },
        {
          label: 'Salinity & hyposalinity',
          level: 'caution',
          guidance: 'Do not add freshwater aquarium salt. If running hyposalinity (1.009 SG) for marine ich in quarantine, lower salinity gradually over 48 hours and verify daily with a calibrated refractometer.',
        },
        {
          label: 'Temperature limit',
          level: 'caution',
          guidance: `Keep quarantine water stable below ${ceilingNote(species, 26)}; raising heat does not kill marine ich (Cryptocaryon) and sharply lowers dissolved oxygen in seawater.`,
        },
      ],
    }
  }

  if (wt === 'saltwater') {
    return {
      groupLabel: 'Marine / Reef Fish',
      summary: `${name} requires marine-specific treatment protocols. Freshwater remedies (table/aquarium salt and 30°C heat) do not cure saltwater parasites and can destabilize marine tanks.`,
      rules: [
        {
          label: 'Copper medications',
          level: 'caution',
          guidance: `Chelated copper can be used for ${name} strictly in a bare hospital tank with daily copper test-kit monitoring — copper is lethal to live rock, corals, shrimp, and snails.`,
        },
        {
          label: 'Salinity & dips',
          level: 'caution',
          guidance: 'Keep display specific gravity steady (1.024–1.026 SG). Only use temperature- and pH-matched freshwater dips or 1.009 SG hyposalinity in dedicated fish-only quarantine.',
        },
        {
          label: 'Heat therapy',
          level: 'avoid',
          guidance: `Do not raise temperature above ${ceilingNote(species, 26)} to treat ${isParasite ? 'marine parasites' : 'illness'} — heat does not break the Cryptocaryon life cycle and cuts oxygen saturation.`,
        },
        {
          label: 'Hospital tank aeration',
          level: 'safe',
          guidance: 'Remove activated carbon and turn off protein skimmers/UV during medication; run an air stone to keep dissolved oxygen high.',
        },
      ],
    }
  }

  const isBrackish =
    wt === 'brackish' ||
    /figure-eight-puffer|green-spotted-puffer|mudskipper|archer-fish|four-eyed-fish|orange-chromide|mono-argentus|scat/.test(slug)

  if (isBrackish) {
    const isPuffer = /puffer|tetraodont/.test(slug + ' ' + fam)
    return {
      groupLabel: isPuffer ? 'Brackish Scaleless Puffer' : 'Brackish / Estuarine Fish',
      summary: `${name} relies on marine-grade brackish salinity for osmotic stability. Sudden salinity swings or freshwater-only salt dosing can trigger gill stress and filter crashes.`,
      rules: [
        {
          label: 'Salt mix & specific gravity',
          level: 'caution',
          guidance: 'Use marine aquarium salt mix (not plain NaCl alone) measured with a refractometer; shift specific gravity by no more than 0.002 per week to preserve biofilter bacteria.',
        },
        {
          label: 'Copper & dyes',
          level: isPuffer ? 'avoid' : 'caution',
          guidance: isPuffer
            ? `${name} is scaleless and highly sensitive to copper and formalin/malachite-green dyes — avoid copper and prefer praziquantel/levamisole or half-dose alternatives.`
            : 'Avoid copper in tanks with invertebrates; remove chemical media (carbon/Purigen) and increase aeration before any medication.',
        },
        {
          label: 'Temperature ceiling',
          level: 'caution',
          guidance: `Stay within ${name}'s safe thermal range (max ${ceilingNote(species, 28)}) and match replacement water temperature and salinity closely.`,
        },
      ],
    }
  }

  const isScalelessFresh =
    /cobit|botiid|balitor|gastromyz|apteronot|notopter|polypter|mastacembel|tetraodont|silur|pimelod|schilb|mochok|sisor|bagr/.test(fam) ||
    /loach|knifefish|bichir|rope-fish|puffer|spiny-eel|fire-eel|glass-catfish|pictus-catfish|featherfin-catfish|upside-down-catfish|asian-stone-catfish|stingray/.test(slug)

  if (isScalelessFresh) {
    const isCoolHillstream = /hillstream|weather-loach|dojo|panda-loach/.test(slug) || (maxC !== null && maxC <= 24)
    return {
      groupLabel: isCoolHillstream ? 'Cool-Water Scaleless / Micro-Scaled Fish' : 'Scaleless / Micro-Scaled Freshwater Fish',
      summary: `${name} has scaleless or deeply embedded micro-scaled skin that absorbs dissolved chemicals far faster than scaled community fish.`,
      rules: [
        {
          label: 'Copper & formalin/malachite green',
          level: 'avoid',
          guidance: `Avoid copper-based remedies for ${name}. If a dye/formalin treatment is unavoidable for ich or velvet, start at half-strength with strong aeration and watch closely for flashing or gasping.`,
        },
        {
          label: 'Aquarium salt',
          level: 'avoid',
          guidance: `Avoid routine or high-dose aquarium salt (1 tbsp/gal); prolonged salt exposure causes osmotic stress and skin irritation in scaleless species.`,
        },
        {
          label: 'Heat therapy',
          level: isCoolHillstream ? 'avoid' : 'caution',
          guidance: isCoolHillstream
            ? `Do NOT raise water above ${ceilingNote(species, 24)} — ${name} requires cool, highly oxygenated water and suffocates rapidly under tropical heat treatments.`
            : `Only raise temperature gently within ${name}'s upper tolerance (do not exceed ${ceilingNote(species, 28)}) and add an air stone to offset oxygen loss.`,
        },
        {
          label: 'Safer first steps',
          level: 'safe',
          guidance: 'Verify 0 ppm ammonia/nitrite first; praziquantel (for flukes/tapeworms) and clean daily water changes are much better tolerated than harsh external dyes.',
        },
      ],
    }
  }

  const isArmoredCatfish =
    /callichthy|loricari|dorad/.test(fam) ||
    /cory|pleco|otocinclus|twig-catfish|raphael-catfish|whiptail/.test(slug)

  if (isArmoredCatfish) {
    return {
      groupLabel: 'Armored Bottom Catfish (Corydoras / Pleco / Otocinclus)',
      summary: `${name} carries bony scutes instead of typical scales and rests directly on the substrate, making it sensitive to sodium chloride, copper, and dirty gravel.`,
      rules: [
        {
          label: 'Aquarium salt',
          level: 'avoid',
          guidance: `Avoid prolonged aquarium salt in ${name}'s main tank — armored catfish are salt-sensitive and experience osmotic stress at standard 1 tbsp/gal doses.`,
        },
        {
          label: 'Copper & dye medications',
          level: 'caution',
          guidance: 'Avoid copper-based treatments; if treating external parasites, remove carbon, aerate heavily, and verify the product label explicitly allows armored catfish/plecos.',
        },
        {
          label: 'Substrate & oxygen at the bottom',
          level: 'safe',
          guidance: 'Deep-vacuum detritus and keep dissolved oxygen high near the bottom layer; dirty substrate drives most barbel erosion and bacterial belly sores.',
        },
        {
          label: 'Temperature limit',
          level: 'caution',
          guidance: `Keep water below ${ceilingNote(species, 26)} unless the species is a warm-water variety; sudden overheating stresses cool-leaning Corydoras and Otocinclus.`,
        },
      ],
    }
  }

  const isLabyrinth =
    /osphronem|anabant|belonti/.test(fam) ||
    /betta|gourami|paradise-fish/.test(slug)

  if (isLabyrinth) {
    return {
      groupLabel: 'Labyrinth Fish (Anabantoid)',
      summary: `${name} breathes atmospheric air at the water surface using a labyrinth organ, so surface oils, cold room drafts, and harsh flow interfere directly with respiration.`,
      rules: [
        {
          label: 'Oil-based remedies ("-fix" products)',
          level: 'avoid',
          guidance: `Avoid tea-tree or bay-oil remedies (such as Melafix/Bettafix) for ${name} — botanical oils can coat the delicate labyrinth organ and impair surface breathing.`,
        },
        {
          label: 'Aquarium salt',
          level: 'caution',
          guidance: 'Short-term low-dose non-iodized aquarium salt (1 tsp per 2–5 gal in a bare hospital tank) is generally tolerated for mild fin rot, but never leave salt indefinitely in planted tanks.',
        },
        {
          label: 'Warm surface air & gentle flow',
          level: 'safe',
          guidance: `Keep a fitted lid so surface air matches tank warmth (up to ${ceilingNote(species, 28)}) and keep filter outflow gentle so a weakened ${name} can reach the surface effortlessly.`,
        },
      ],
    }
  }

  const isColdwater =
    /goldfish|koi|white-cloud|golden-orfe|rosy-barb|denison-barb/.test(slug) ||
    (maxC !== null && maxC <= 24)

  if (isColdwater) {
    return {
      groupLabel: 'Cool-Water / Subtropical Species',
      summary: `${name} thrives in cooler, oxygen-rich water. Tropical heat treatments can cause severe oxygen deprivation and accelerate bacterial infections.`,
      rules: [
        {
          label: 'Heat therapy',
          level: 'avoid',
          guidance: `Do NOT apply tropical 30°C (86°F) heat protocols to ${name} — stay at or below ${ceilingNote(species, 24)} and prioritize heavy aeration.`,
        },
        {
          label: 'Aquarium salt',
          level: 'safe',
          guidance: 'Non-iodized aquarium salt (0.1–0.3% in a bare hospital tank) is generally well tolerated for osmotic relief and nitrite detox, provided no salt-sensitive tank mates or live plants are present.',
        },
        {
          label: 'Copper & filter safety',
          level: 'caution',
          guidance: 'Test ammonia and nitrite daily during any medication — cool-water cyprinids produce heavy waste and biofilter disruption can spike toxins fast.',
        },
      ],
    }
  }

  const isHardwater =
    /poecili|goode/.test(fam) ||
    /guppy|molly|platy|swordtail|endler|tropheus|frontosa|mbuna|demasoni|electric-yellow|peacock-cichlid|julidochromis|leleupi|blue-dolphin|red-empress|fairy-cichlid/.test(slug)

  if (isHardwater) {
    return {
      groupLabel: 'Hard-Water / Alkaline Species',
      summary: `${name} depends on mineral-rich, buffered alkaline water. Soft or acidic water rapidly causes osmotic stress, clamped fins, and secondary infections.`,
      rules: [
        {
          label: 'Water hardness & pH stability',
          level: 'safe',
          guidance: `Before dosing medications, verify GH/KH and pH match ${name}'s hard-water baseline — correcting low hardness often resolves clamping and shimmies without drugs.`,
        },
        {
          label: 'Aquarium salt',
          level: 'safe',
          guidance: 'Tolerates mild non-iodized aquarium salt (1 tsp per 3–5 gal in a hospital tank) well during external parasite or fin-rot recovery, unless housed with live plants or snails.',
        },
        {
          label: 'Copper & invertebrate check',
          level: 'caution',
          guidance: 'Remove activated carbon before medicating and never use copper-containing treatments in tanks holding shrimp, snails, or sensitive bottom dwellers.',
        },
      ],
    }
  }

  return {
    groupLabel: 'Tropical Freshwater Fish',
    summary: `${name} responds best when water quality is stabilized first and medications are targeted to a confirmed cause in a well-aerated hospital tank.`,
    rules: [
      {
        label: 'Aquarium salt',
        level: 'caution',
        guidance: 'Use mild non-iodized aquarium salt (1 tsp per 3–5 gal) only in a bare hospital tank — skip salt in planted tanks or alongside snails, shrimp, and scaleless catfish/loaches.',
      },
      {
        label: 'Copper & dye treatments',
        level: 'caution',
        guidance: 'Copper is lethal to aquarium shrimp and snails and can stress delicate softwater tetras/rasboras; always verify exact net tank volume and remove activated carbon first.',
      },
      {
        label: 'Heat & dissolved oxygen',
        level: 'caution',
        guidance: `Do not push water temperature above ${ceilingNote(species, 28)} without adding an extra air stone, as warm medicated water holds significantly less dissolved oxygen.`,
      },
      {
        label: 'Avoid stacking medications',
        level: 'safe',
        guidance: `Treat one confirmed issue at a time for ${name} — combining antibiotics, antiparasitics, and salt simultaneously stresses the kidneys and biofilter.`,
      },
    ],
  }
}
