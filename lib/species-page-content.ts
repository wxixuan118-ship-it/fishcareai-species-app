
import { withArticle } from '@/lib/article'
import type { SectionBlock } from '@/lib/health-sections'
import { correctionFor } from '@/lib/species-corrections'
import type { Species } from '@/types/species'
import type { SpeciesHealthProblem } from '@/lib/species-health'

type Env = {
  temp_min_c?: number; temp_max_c?: number; ph_min?: number; ph_max?: number
  hardness_dgh?: string; min_tank_liters?: number; nitrate_ppm_max?: number
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)

/** The DB stores some sizes as bare numbers ("4-6"); those are centimetres. */
const sizeWithUnit = (raw: unknown) => {
  const value = String(raw).trim().replace(/\.$/, '')
  return /(?:cm|mm|inch(?:es)?|in\b|feet|ft|\dm\b|metres?|meters?)/i.test(value) ? value : value + ' cm'
}

/**
 * 2026-12-01: species profiles averaged 595 words — the thinnest section left.
 * These blocks use data the database already holds (adult size, water range,
 * the species' own health pages) so 222 pages stop being one-paragraph stubs.
 */
export function speciesSections(species: Species, problems: SpeciesHealthProblem[]): SectionBlock[] {
  const e = (species.environment ?? {}) as unknown as Env
  const name = species.common_name
  const tMin = num(e.temp_min_c), tMax = num(e.temp_max_c)
  const phMin = num(e.ph_min), phMax = num(e.ph_max)
  const tank = num(e.min_tank_liters)
  const nitrate = num(e.nitrate_ppm_max)
  const blocks: SectionBlock[] = []

  blocks.push({ type: 'h2', text: 'How to keep ' + withArticle(name) + ' healthy' })
  blocks.push({
    type: 'p',
    text: 'Most ' + name + ' problems in captivity come from water, not from disease. Test in this order before treating anything, and correct what is out of range first:',
  })
  blocks.push({
    type: 'ul',
    items: [
      '**Ammonia and nitrite** — both must read zero. Any colour means the filter is not keeping up.',
      nitrate !== null
        ? '**Nitrate** — keep it under ' + nitrate + ' ppm. Above that, appetite, colour and wound healing all degrade.'
        : '**Nitrate** — keep it low and stable; it is the slowest stressor to show and the hardest to trace back.',
      tMin !== null && tMax !== null
        ? '**Temperature** — ' + tMin + '–' + tMax + ' °C, held steady. A heater that drops overnight causes more symptoms than an infection.'
        : '**Temperature** — steady, inside the range shown above.',
      phMin !== null && phMax !== null
        ? '**pH** — ' + phMin + '–' + phMax + '. Stability matters more than the exact number; a swing is what harms the fish.'
        : '**pH** — stable; a swing harms more than an imperfect value.',
    ],
  })

  if (problems.length) {
    const top = problems.slice(0, 5)
    blocks.push({ type: 'h2', text: 'Common ' + name + ' health problems' })
    blocks.push({
      type: 'p',
      text: 'These are the guides we hold for this species, ordered by how quickly they need attention. Each one covers the causes, how to tell them apart, and what to do first.',
    })
    blocks.push({
      type: 'ul',
      items: top.map((p) => {
        const tag = p.urgency === 'emergency' ? '**Emergency.** ' : p.urgency === 'urgent' ? '**Urgent.** ' : ''
        const desc = p.description ? ' ' + p.description.replace(/\s+/g, ' ').trim() : ''
        return tag + '[' + p.problem_name + '](/fish-health/' + p.slug + ') —' + desc
      }),
    })
  }

  if (tank !== null) {
    blocks.push({ type: 'h2', text: 'Tank size for ' + withArticle(name) })
    blocks.push({
      type: 'p',
      text: correctionFor(species.slug)?.tankNote ?? 'The minimum usually quoted for this species is ' + tank + ' L, and that figure is for one adult with normal filtration and weekly water changes. It is a floor, not a target: a pair needs meaningfully more volume, and a tank at the minimum leaves no room for a hospital tank or for the fish\'s adult size.',
    })
    blocks.push({
      type: 'ul',
      items: [
        '**Stocking is about adult size, not the size in the shop.** ' + (species.physical?.size_cm ? 'Adult size: ' + sizeWithUnit(species.physical.size_cm) + '.' : 'Check the adult size above before you buy tank mates.'),
        '**Filtration matters more than litres.** A filter rated for the volume is not always rated for the fish — waste output scales with body mass.',
        '**Leave headroom.** A tank run at its limit has no capacity to absorb a missed water change or a feeding mistake.',
      ],
    })
  }

  return blocks
}
