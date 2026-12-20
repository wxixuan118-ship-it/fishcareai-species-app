import { withArticle, withArticleCap } from '@/lib/article'
import type { SectionBlock } from '@/lib/health-sections'
import type { SpeciesBrief } from '@/types/fish-health'
import { medicationSafetyFor } from '@/lib/medication-safety'

/**
 * 2026-12-08: the species layer for the ~5,400 legacy symptom pages.
 *
 * Each symptom's playbook (health-playbooks.ts) is shared by ~250 species, so
 * two pages for the same symptom read about two-thirds alike once the fish name
 * is swapped. This section is built only from the species row (size, water
 * range, tank, schooling, temperament, activity, family, water type) and
 * answers the question the playbook cannot: what about THIS fish makes the
 * symptom more or less likely, and which of its numbers to check today.
 *
 * Nothing here is invented per species: every sentence is a rule applied to a
 * stored value, and a rule whose value is missing is skipped.
 */

type Group = 'skin' | 'gills' | 'bacterial' | 'injury' | 'gut' | 'buoyancy' | 'stress'

const SYMPTOM_GROUPS: Record<string, Group[]> = {
  'white-spots': ['skin'],
  'spots-on-fins': ['skin'],
  'black-spots': ['skin'],
  'fuzzy-growth': ['skin', 'injury'],
  'mucus-coating': ['skin'],
  rubbing: ['skin', 'gills'],
  'missing-scales': ['injury', 'skin'],
  gasping: ['gills'],
  'rapid-breathing': ['gills', 'skin'],
  coughing: ['gills', 'skin'],
  'fin-rot': ['bacterial', 'injury'],
  'torn-fins': ['injury', 'bacterial'],
  'red-streaks': ['bacterial'],
  'cloudy-eyes': ['bacterial'],
  'bulging-eyes': ['bacterial'],
  bloated: ['gut'],
  'sunken-belly': ['gut'],
  'not-eating': ['gut', 'stress'],
  floating: ['buoyancy', 'gut'],
  sinking: ['buoyancy', 'gut'],
  'swimming-sideways': ['buoyancy'],
  'curled-body': ['buoyancy', 'stress'],
  hiding: ['stress'],
  lethargic: ['stress', 'gills'],
  darting: ['stress', 'skin'],
  jumping: ['stress', 'gills'],
  aggressive: ['stress'],
  'clamped-fins': ['stress', 'skin'],
  'pale-color': ['stress'],
  'losing-color': ['stress'],
}

const BOTTOM_FAMILIES = /callichthyidae|loricariidae|cobitidae|botiidae|nemacheilidae|gastromyzontidae|balitoridae|mastacembelidae|mochokidae|gobiidae/
const LABYRINTH_FAMILIES = /osphronemidae|anabantidae|helostomatidae|belontiidae|channidae/
const LIVEBEARER_FAMILIES = /poeciliidae|goodeidae|anablepidae/
const FANCY_GOLDFISH = /goldfish|oranda|ryukin|ranchu|lionhead|pearlscale|telescope|bubble-eye|celestial|fantail/

type Ctx = {
  fish: string
  slug: string
  family: string
  familyLabel: string | null
  marine: boolean
  brackish: boolean
  tMin: number | null
  tMax: number | null
  phMin: number | null
  phMax: number | null
  minTank: number | null
  nitrate: number | null
  sizeMax: number | null
  sizeText: string
  temperament: string
  aggression: string
  activity: string
  schooling: boolean
  difficulty: string
  scaleless: boolean
  bottom: boolean
  labyrinth: boolean
  livebearer: boolean
  fancy: boolean
}

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : '')

/** Largest number in a stored range such as "50-60" or "3.8–5.0 cm". */
function maxOf(text: string): number | null {
  const all = (text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number).filter((x) => x > 0 && x < 1000)
  return all.length ? Math.max(...all) : null
}

function ctxOf(species: SpeciesBrief, fish: string, problemSlug: string): Ctx {
  const e = (species.environment ?? {}) as unknown as Record<string, unknown>
  const p = (species.physical ?? {}) as unknown as Record<string, unknown>
  const b = (species.behavior ?? {}) as unknown as Record<string, unknown>
  const water = str(species.water_type).toLowerCase()
  const family = str(species.family).toLowerCase()
  const temperament = str(b.temperament).toLowerCase()
  const sizeText = str(p.size_cm)
  const med = medicationSafetyFor(species, problemSlug)
  return {
    fish,
    slug: species.slug.toLowerCase(),
    family,
    familyLabel: species.family ? str(species.family).split(/\s|\(/)[0] : null,
    marine: water.includes('salt') || water.includes('marine'),
    brackish: water.includes('brackish'),
    tMin: num(e.temp_min_c),
    tMax: num(e.temp_max_c),
    phMin: num(e.ph_min),
    phMax: num(e.ph_max),
    minTank: num(e.min_tank_liters),
    nitrate: num(e.nitrate_ppm_max),
    sizeMax: maxOf(sizeText),
    sizeText,
    temperament,
    aggression: str(b.aggression_level).toLowerCase(),
    activity: str(b.activity_level).toLowerCase(),
    schooling: b.schooling === true,
    difficulty: str(species.difficulty_level).toLowerCase(),
    scaleless: /scaleless|micro-scaled/i.test(med.groupLabel),
    bottom: /bottom|substrate|burrow/.test(temperament) || BOTTOM_FAMILIES.test(family),
    labyrinth: LABYRINTH_FAMILIES.test(family) || /betta|gourami|paradise-fish/.test(species.slug),
    livebearer: LIVEBEARER_FAMILIES.test(family),
    fancy: FANCY_GOLDFISH.test(species.slug),
  }
}

/** "a" or "an" before a name or number word. */
const dash = (t: string) => t.replace(/(\d)\s*-\s*(\d)/g, '$1–$2')

const gal = (l: number) => Math.round(l / 3.785)
const range = (a: number | null, b: number | null, unit = '') =>
  a !== null && b !== null ? `${a}–${b}${unit}` : null

// Dissolved oxygen at 100% saturation, fresh water at sea level (mg/L).
const DO_FRESH: [number, number][] = [[0, 14.6], [5, 12.8], [10, 11.3], [15, 10.1], [20, 9.1], [25, 8.3], [30, 7.6], [35, 7.0]]
function oxygenAt(tempC: number, marine: boolean): number {
  let v = DO_FRESH[DO_FRESH.length - 1][1]
  for (let i = 0; i < DO_FRESH.length - 1; i++) {
    const [t0, o0] = DO_FRESH[i]
    const [t1, o1] = DO_FRESH[i + 1]
    if (tempC <= t1) { v = o0 + ((o1 - o0) * (Math.max(tempC, t0) - t0)) / (t1 - t0); break }
  }
  return Math.round((marine ? v * 0.8 : v) * 10) / 10
}

type Row = { weight: number; factor: string; why: string; check: string }
type Factor = (c: Ctx, g: Group[], slug: string) => Row | null

const has = (g: Group[], ...want: Group[]) => want.some((x) => g.includes(x))

const FACTORS: Factor[] = [
  // Temperature window
  (c, g) => {
    if (c.tMin === null || c.tMax === null) return null
    const width = c.tMax - c.tMin
    if (width > 5 || !has(g, 'skin', 'stress', 'gut')) return null
    const narrow = width <= 3
    return {
      weight: has(g, 'skin') ? (narrow ? 3 : 2) : narrow ? 2 : 1,
      factor: narrow ? `Narrow temperature window (${c.tMin}–${c.tMax} °C)` : `Temperature floor of ${c.tMin} °C`,
      why: `The ${c.fish} is kept at ${c.tMin}–${c.tMax} °C${narrow ? `, a band of only ${width} °C` : ''}. A water change with colder tap water or a heater that fails overnight takes it below ${c.tMin} °C, and a chilled fish is the usual starting point for ${has(g, 'skin') ? 'ich and other skin parasites' : 'appetite loss, clamped fins and slow recovery'}.`,
      check: `Read the thermometer in the morning and evening, and match new water to the tank within 1–2 °C.`,
    }
  },
  (c, g, slug) => {
    if (c.tMax === null || c.tMax < 28 || !(has(g, 'gills') || /lethargic|floating|jumping/.test(slug))) return null
    const o2 = oxygenAt(c.tMax, c.marine)
    const o2ref = oxygenAt(22, c.marine)
    return {
      weight: has(g, 'gills') ? 3 : 1,
      factor: `Warm water at the top of its range (${c.tMax} °C)`,
      why: `At ${c.tMax} °C fully aerated ${c.marine ? 'seawater' : 'water'} holds only about ${o2} mg/L of oxygen, against ${o2ref} mg/L at 22 °C. ${withArticleCap(c.fish)} kept near its upper limit has less margin when the filter slows or the tank is heavily stocked.`,
      check: 'Make sure the surface is rippling and the filter outflow is strong; add an airstone before changing anything else.',
    }
  },
  (c, g) => {
    if (c.tMax === null || c.tMax > 24 || !has(g, 'gills', 'stress', 'skin')) return null
    return {
      weight: has(g, 'gills') ? 3 : 2,
      factor: `Cool-water fish (up to ${c.tMax} °C)`,
      why: `The ${c.fish} prefers cooler water than most tropical fish. A room in summer or a tropical heater setting can take it above ${c.tMax} °C, where oxygen drops and the fish ${has(g, 'gills') ? 'breathes harder' : 'becomes stressed'}. It also rules out the usual ich advice of heating to 30 °C.`,
      check: `Check the afternoon temperature; anything above ${c.tMax} °C is the first thing to fix.`,
    }
  },
  // Water chemistry
  (c, g) => {
    if (c.marine || c.phMax === null || c.phMax > 7.0 || !has(g, 'skin', 'bacterial', 'stress', 'gills')) return null
    return {
      weight: has(g, 'skin') ? 2 : 1,
      factor: `Soft, slightly acidic water (pH ${range(c.phMin, c.phMax)})`,
      why: `Hard, alkaline tap water above pH ${c.phMax} irritates the skin and gills of ${withArticle(c.fish)} over weeks, and the slime coat thickens or thins in response. Soft water also has little buffering, so pH can crash between water changes.`,
      check: `Test pH and KH; if KH is near zero, pH swings are likely. Bring new water to the tank's pH before a large change.`,
    }
  },
  (c, g) => {
    if (c.marine || c.phMin === null || c.phMin < 7.5 || !has(g, 'skin', 'gills', 'stress', 'bacterial')) return null
    return {
      weight: has(g, 'stress', 'gills') ? 2 : 1,
      factor: `Hard, alkaline water (pH ${range(c.phMin, c.phMax)})`,
      why: `The ${c.fish} needs a high, steady pH. Waste acids use up the buffer between water changes, and a slide below pH ${c.phMin} shows first as ${has(g, 'gills') ? 'faster breathing' : 'dull color, hiding and a fish that stops displaying'}.`,
      check: `Test pH and KH weekly; a falling KH predicts the pH drop before the fish shows it.`,
    }
  },
  (c, g) => {
    if (!c.marine || !has(g, 'skin', 'gills', 'stress', 'bacterial')) return null
    return {
      weight: 2,
      factor: 'Marine fish: salinity and top-off',
      why: `Evaporation leaves the salt behind, so a reef or marine tank without an auto top-off drifts saltier every day, and a large top-up swings it back. ${withArticleCap(c.fish)} reacts to that swing with stress, and ${has(g, 'skin') ? 'marine ich and velvet' : 'infections'} follow stress.`,
      check: `Measure salinity with a calibrated refractometer${c.nitrate !== null ? ` and keep nitrate under ${c.nitrate} ppm` : ''}.`,
    }
  },
  (c, g) => {
    if (!c.brackish || !has(g, 'skin', 'stress', 'bacterial')) return null
    return {
      weight: 2,
      factor: 'Brackish-water fish',
      why: `${withArticleCap(c.fish)} kept in plain fresh water for months is chronically stressed and prone to skin and fin infections. Many problems in this species trace back to missing or inconsistent salt.`,
      check: 'Measure specific gravity and keep it steady between water changes.',
    }
  },
  (c, g) => {
    if (c.nitrate === null || c.nitrate > 20 || !has(g, 'bacterial', 'skin')) return null
    return {
      weight: has(g, 'bacterial') ? 3 : 1,
      factor: `Low nitrate tolerance (under ${c.nitrate} ppm)`,
      why: `The ${c.fish} is listed with a nitrate ceiling of ${c.nitrate} ppm, ${c.nitrate <= 10 ? 'far ' : ''}stricter than the 40 ppm many community tanks drift up to between water changes. Long exposure above it wears down the skin and fins first, which is where ${has(g, 'bacterial') ? 'bacterial infections' : 'parasites'} take hold.`,
      check: `Test nitrate just before the weekly water change; if it is above ${c.nitrate} ppm, change more water or change it more often.`,
    }
  },
  // Size and stocking
  (c, g) => {
    if (!((c.sizeMax !== null && c.sizeMax >= 25) || (c.minTank !== null && c.minTank >= 300))) return null
    if (!has(g, 'bacterial', 'gills', 'gut', 'skin', 'stress')) return null
    const tank = c.minTank !== null ? ` One adult needs at least ${c.minTank} L (${gal(c.minTank)} US gal).` : ''
    return {
      weight: has(g, 'bacterial', 'gills') ? 3 : 2,
      factor: `Large fish${c.sizeText ? ` (adult size ${dash(c.sizeText)}${/cm/.test(c.sizeText) ? '' : ' cm'})` : ''}`,
      why: `A big ${c.fish} eats and excretes like several small fish, so ammonia and nitrate climb fast between water changes.${tank} Kept in a smaller tank, it lives in the conditions that cause ${has(g, 'bacterial') ? 'fin rot, cloudy eyes and red streaks' : 'most of the symptoms on this page'}.`,
      check: c.nitrate !== null ? `Test nitrate the day before a water change; it should be under ${c.nitrate} ppm.` : 'Test ammonia and nitrate the day before a water change.',
    }
  },
  (c, g) => {
    if (c.sizeMax === null || c.sizeMax > 5) return null
    if (!has(g, 'gut', 'skin', 'gills', 'stress')) return null
    return {
      weight: has(g, 'gut') ? 3 : 1,
      factor: `Small fish (about ${c.sizeMax} cm as an adult)`,
      why: has(g, 'gut')
        ? `A ${c.sizeMax}-cm fish has very little reserve. ${withArticleCap(c.fish)} that misses food for more than a few days loses condition quickly, and larger tank mates can take the food before it gets any.`
        : `Small fish have small gills and little reserve, so a parasite load or a water problem that a large fish tolerates can overwhelm ${withArticle(c.fish)} within days.`,
      check: has(g, 'gut')
        ? 'Watch this fish at feeding time to confirm it actually gets food.'
        : 'Act on day one rather than waiting to see whether it improves.',
    }
  },
  // Social life
  (c, g) => {
    if (!c.schooling || !has(g, 'stress', 'gut', 'skin')) return null
    return {
      weight: has(g, 'stress') ? 3 : 1,
      factor: 'Schooling fish',
      why: `${withArticleCap(c.fish)} kept alone or in a group of two or three lives in constant alarm: it hides, loses color and eats poorly, and a stressed fish picks up infections more easily.`,
      check: 'Count the group; six or more of the same species is the usual minimum.',
    }
  },
  (c, g) => {
    const aggressive = c.aggression === 'high' || /aggressive|territorial|predat/.test(c.temperament)
    if (!aggressive || !has(g, 'injury', 'bacterial', 'stress')) return null
    return {
      weight: has(g, 'injury') ? 3 : 2,
      factor: `Territorial temperament${c.temperament ? ` (“${c.temperament}”)` : ''}`,
      why: has(g, 'injury', 'bacterial')
        ? `Torn fins and lost scales on ${withArticle(c.fish)} are often fight damage, and infection follows the wound. Check for injuries from a rival before treating for disease.`
        : `${withArticleCap(c.fish)} defends space. In a tank without enough room or cover, the weaker fish hides and stops eating, and the dominant one stays on edge.`,
      check: 'Watch the tank for ten minutes with the lights on: who chases whom, and where each fish retreats.',
    }
  },
  (c, g) => {
    const peaceful = (c.aggression === 'low' || /peaceful|timid|shy/.test(c.temperament)) && !/aggressive|territorial|predat/.test(c.temperament)
    if (!peaceful || !has(g, 'injury', 'stress')) return null
    return {
      weight: has(g, 'injury') ? 2 : 1,
      factor: 'Peaceful fish',
      why: `The ${c.fish} does not fight back. Ragged fins, missing scales or a fish that stays hidden often point to a fin-nipping or boisterous tank mate rather than to disease.`,
      check: 'Look for a tank mate that follows or nips this fish, especially around feeding.',
    }
  },
  // Activity and body plan
  (c, g) => {
    const active = c.activity === 'high' || /\bactive\b|fast/.test(c.temperament)
    if (!active || !has(g, 'stress', 'gills')) return null
    return {
      weight: 1,
      factor: 'Very active swimmer',
      why: `An active ${c.fish} uses more oxygen and needs open swimming space. Cramped tanks and still water show up as darting, jumping and fast breathing.`,
      check: 'Make sure the tank has a tight lid and a clear swimming lane along its length.',
    }
  },
  (c, g) => {
    if (!c.bottom || !has(g, 'bacterial', 'injury', 'gut', 'stress', 'skin')) return null
    return {
      weight: has(g, 'gut', 'bacterial') ? 2 : 1,
      factor: 'Bottom dweller',
      why: has(g, 'gut')
        ? `${withArticleCap(c.fish)} feeds on the bottom, so food eaten by midwater fish never reaches it; a thin belly is often hunger, not disease.`
        : `The ${c.fish} spends its time on the substrate, so dirty or sharp gravel is in constant contact with its belly, fins${/eel/.test(c.slug) ? ' and skin' : ' and barbels'}. Waste that settles there is what it rests in.`,
      check: has(g, 'gut')
        ? 'Drop sinking food after lights-out and check that it is eaten.'
        : 'Vacuum the substrate and check that the grain is smooth sand or rounded gravel.',
    }
  },
  (c, g, slug) => {
    if (!c.labyrinth || !(has(g, 'gills') || /floating|lethargic/.test(slug))) return null
    return {
      weight: has(g, 'gills') ? 3 : 1,
      factor: 'Labyrinth (air-breathing) fish',
      why: `The ${c.fish} breathes air from the surface as part of normal life, so trips to the surface alone are not a warning sign. What matters is a change: more frequent gulps, hanging at the top, or breathing hard between gulps.`,
      check: 'Keep a gap of warm, humid air under the lid, and note how often it rises compared with last week.',
    }
  },
  (c, g) => {
    if (!c.livebearer || !has(g, 'gut', 'stress')) return null
    return {
      weight: has(g, 'gut') ? 2 : 1,
      factor: 'Livebearer',
      why: `A female ${c.fish} carrying fry grows round over about four weeks and may hide before giving birth. That is easy to mistake for bloat, and constant chasing by males is a common source of stress.`,
      check: 'Look at the belly shape from above: pregnancy is even on both sides, dropsy lifts the scales.',
    }
  },
  (c, g) => {
    if (!c.fancy || !has(g, 'buoyancy', 'gut')) return null
    return {
      weight: 3,
      factor: 'Round-bodied fancy goldfish',
      why: `The compressed body of ${withArticle('fancy ' + c.fish)} leaves little room for the gut and swim bladder, so floating, sinking and listing after meals are far more common than in slim-bodied fish.`,
      check: 'Soak dry food before feeding and offer blanched peas or gel food for a few days.',
    }
  },
  (c, g) => {
    if (!c.scaleless || !has(g, 'skin', 'bacterial')) return null
    return {
      weight: 2,
      factor: 'Scaleless or fine-scaled skin',
      why: `The ${c.fish} absorbs dissolved chemicals through its skin faster than scaled fish. That makes it quick to show skin irritation, and also quick to be harmed by full-strength copper, formalin or salt.`,
      check: 'Read the medication box below before dosing anything.',
    }
  },
  (c) => {
    if (c.difficulty !== 'advanced') return null
    return {
      weight: 1,
      factor: 'Demanding species',
      why: `The ${c.fish} is rated an advanced fish: its safe range is narrower and it declines faster than a beginner species. Waiting a few days to see is riskier here.`,
      check: 'Start the checks today and keep notes of each reading.',
    }
  },
]

function thresholds(c: Ctx, g: Group[]): string[] {
  const out: string[] = []
  if (c.tMin !== null && c.tMax !== null) {
    out.push(`**Temperature:** keep it between **${c.tMin} and ${c.tMax} °C**. Colder water slows its immune response and recovery; warmer water holds less oxygen.`)
  }
  if (has(g, 'gills', 'buoyancy', 'stress') && c.tMax !== null) {
    out.push(`**Oxygen at ${c.tMax} °C:** about **${oxygenAt(c.tMax, c.marine)} mg/L** when fully aerated. Most fish start to struggle well before the water is empty of oxygen, so aim for full saturation.`)
  }
  if (c.phMin !== null && c.phMax !== null) {
    out.push(`**pH:** **${c.phMin}–${c.phMax}**. A slow move outside this range is less harmful than a sudden swing inside it.`)
  }
  if (c.nitrate !== null) out.push(`**Nitrate:** under **${c.nitrate} ppm**, with ammonia and nitrite at zero.`)
  if (c.minTank !== null) out.push(`**Tank:** at least **${c.minTank} L (${gal(c.minTank)} US gal)** for one adult${c.schooling ? ', more for the group it should live in' : ''}.`)
  if (has(g, 'skin') && c.tMax !== null && !c.marine) {
    out.push(c.tMax >= 28
      ? `**Heat treatment:** raising the water to 28–30 °C for ich is ${c.tMax >= 30 ? 'within' : 'at the edge of'} this fish's range; go no higher than ${Math.max(c.tMax, 28)} °C and add aeration.`
      : `**Heat treatment:** not suitable. The usual 30 °C ich method is above this fish's ${c.tMax} °C limit.`)
  }
  return out
}

function profileSentence(c: Ctx): string {
  const parts: string[] = []
  const what = [
    c.sizeMax !== null ? `${c.sizeMax}-cm` : '',
    c.schooling ? 'schooling' : '',
    c.marine ? 'marine' : c.brackish ? 'brackish-water' : 'freshwater',
    'fish',
  ].filter(Boolean).join(' ')
  parts.push(`The ${c.fish} is ${withArticle(what)}${c.familyLabel ? ` from the ${c.familyLabel} family` : ''}`)
  const t = range(c.tMin, c.tMax, ' °C')
  const ph = range(c.phMin, c.phMax)
  if (t || ph) parts.push(`kept at ${[t, ph ? `pH ${ph}` : null].filter(Boolean).join(' and ')}`)
  let s = parts.join(', ') + '.'
  if (c.temperament) s += ` Its temperament is usually given as “${c.temperament}”.`
  return s
}

export function speciesRiskSection(
  problemSlug: string,
  problemName: string,
  species: SpeciesBrief,
  fish: string,
): { blocks: SectionBlock[]; faq: { q: string; a: string } | null } | null {
  const groups = SYMPTOM_GROUPS[problemSlug]
  if (!groups) return null
  const c = ctxOf(species, fish, problemSlug)
  const rows = FACTORS.map((f) => f(c, groups, problemSlug))
    .filter((r): r is Row => r !== null)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 5)
  const limits = thresholds(c, groups)
  if (rows.length === 0 && limits.length < 2) return null

  const symptom = problemName.toLowerCase()
  const blocks: SectionBlock[] = [
    { type: 'h2', text: `What makes ${symptom} different in the ${fish}` },
    { type: 'p', text: profileSentence(c) + (rows.length
      ? ` Those traits change which causes of ${symptom} are most likely, ranked below for this species.`
      : '') },
  ]
  if (rows.length) {
    blocks.push({
      type: 'table',
      head: ['Trait', `Why it matters for ${symptom}`, 'What to check'],
      rows: rows.map((r) => [r.factor, r.why, r.check]),
    })
  }
  if (limits.length) {
    blocks.push({ type: 'h2', text: `${fish} numbers to check today` })
    blocks.push({ type: 'ul', items: limits })
  }

  let faq: { q: string; a: string } | null = null
  const t = range(c.tMin, c.tMax, ' °C')
  if (t && rows.length) {
    const top = rows[0]
    faq = {
      q: `What should I check first for ${symptom} in ${withArticle(fish)}?`,
      a: `For ${withArticle(fish)}, rule this out first: ${top.factor.charAt(0).toLowerCase() + top.factor.slice(1)}. ${top.check} Then keep the water at ${t}${c.phMin !== null && c.phMax !== null ? `, pH ${c.phMin}–${c.phMax}` : ''}${c.nitrate !== null ? `, nitrate under ${c.nitrate} ppm` : ''}, with ammonia and nitrite at zero.`,
    }
  }
  return { blocks, faq }
}
