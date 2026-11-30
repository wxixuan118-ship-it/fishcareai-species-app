import type { SectionBlock } from '@/lib/health-sections'
import type { SpeciesBrief } from '@/types/fish-health'

type Ctx = {
  fish: string
  marine: boolean
  tempRange: string | null
  nitrate: number | null
  minTank: number | null
  small: boolean
}

function ctxOf(species: SpeciesBrief, fish: string): Ctx {
  const e = (species.environment ?? {}) as unknown as Record<string, unknown>
  const tMin = typeof e.temp_min_c === 'number' ? e.temp_min_c : null
  const tMax = typeof e.temp_max_c === 'number' ? e.temp_max_c : null
  const tank = typeof e.min_tank_liters === 'number' ? e.min_tank_liters : null
  const nitrate = typeof e.nitrate_ppm_max === 'number' ? e.nitrate_ppm_max : null
  return {
    fish,
    marine: String(species.water_type ?? '').toLowerCase().includes('salt') || String(species.water_type ?? '').toLowerCase().includes('marine'),
    tempRange: tMin !== null && tMax !== null ? `${tMin}–${tMax} °C` : null,
    nitrate,
    minTank: tank,
    small: tank !== null ? tank <= 120 : true,
  }
}

const FAST = (c: Ctx) => (c.small ? '24–48 hours' : '2–3 days')

function bloated(c: Ctx): SectionBlock[] {
  const { fish } = c
  const water = c.marine ? 'salinity and a stable top-off' : 'ammonia and nitrite'
  const blocks: SectionBlock[] = [
    { type: 'h2', text: `Why a bloated ${fish} is usually not a disease` },
    { type: 'p', text: `A swollen belly on a ${fish} is food, eggs, an obstruction or fluid — in that order of likelihood. Only the last one is an infection, and only the last one needs medication. Work through the four checks below before you open a bottle: each one either explains the belly or sends you to the next.` },
    { type: 'h2', text: 'How to tell which kind of bloat you have' },
    { type: 'ul', items: [
      '**Ate in the last few hours, scales flat, behaving normally** — a food belly. It should be visibly smaller by the next morning.',
      `**Hard belly, no waste for ${c.small ? 'two' : 'three'} days, fish still active** — an obstruction. This is the one that gets worse quickly.`,
      '**Scales lifted like a pinecone, fish hanging back and off food** — dropsy: fluid from an internal infection. Different situation entirely.',
      '**Bloated in the middle but thin behind the gills, white stringy waste** — parasites, not food.',
      ...(c.small ? ['**A round female before spawning** — eggs. Symmetrical, behaving normally, often with a partner nearby.'] : []),
    ] },
    { type: 'h2', text: `What to do, by branch` },
    { type: 'ol', items: [
      `**Food.** Stop feeding the tank for ${FAST(c)}. A healthy ${fish} handles this easily. Then feed a small amount of daphnia or a blanched pea, not a full meal.`,
      `**Obstruction.** Same fast, plus a partial water change and extra surface movement. If nothing passes by day three, or the belly is hard to the touch, this needs a vet — a blocked gut does not clear on its own.`,
      `**Dropsy.** Isolate, stop feeding, keep the water clean. Once the scales lift there is no reliable home cure; the honest goal is protecting the other fish and deciding on quality of life if the fish stops eating.`,
      '**Parasites.** Needs a specific diagnosis before any treatment. Guessing with a broad "internal parasite" product mostly adds stress and muddies the picture.',
    ] },
    { type: 'h2', text: 'What it probably is not' },
    { type: 'ul', items: [
      '**Swim bladder disorder** — that is a buoyancy problem (floating, sinking, listing), not a wide belly.',
      '**A contagious bloat** — dropsy is a symptom of an internal infection, not something that passes fish to fish.',
      `**Something a general tonic fixes** — no product corrects a food belly or an obstruction. Test ${water} first.`,
    ] },
    { type: 'h2', text: 'How long until it improves' },
    { type: 'ul', items: [
      'Food: **12–24 hours** after the fast starts.',
      `Obstruction: **${c.small ? '2–3' : '3–4'} days** with fasting; no change by day three means vet.`,
      'Dropsy: does not resolve without treatment, and often not with it.',
      'Parasites: 1–2 weeks after the correct treatment.',
    ] },
    { type: 'h2', text: `When a bloated ${fish} needs help` },
    { type: 'ul', items: [
      'Scales lifted, fish isolated and not eating — isolate today.',
      'Hard belly with no waste for three days.',
      'Weight loss behind the head alongside the swollen belly.',
      c.nitrate !== null
        ? `Several fish bloated at once — test the water before anything else; nitrate above ${c.nitrate} ppm is the usual shared cause.`
        : 'Several fish bloated at once — test the water before anything else.',
    ] },
  ]
  return blocks
}

const PLAYBOOKS: Record<string, (c: Ctx) => SectionBlock[]> = {
  bloated,
}

/**
 * 2026-11-30: hand-written judgement per symptom, rendered with the species'
 * own numbers. One playbook covers ~250 pages; the species-specific layer
 * (SpeciesFacts) supplies the parameters.
 */
export function playbookFor(problemSlug: string, species: SpeciesBrief, fish: string): SectionBlock[] | null {
  const build = PLAYBOOKS[problemSlug]
  return build ? build(ctxOf(species, fish)) : null
}

export const PLAYBOOK_SLUGS = Object.keys(PLAYBOOKS)
