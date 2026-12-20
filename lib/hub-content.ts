
import { withArticle } from '@/lib/article'
import type { SectionBlock } from '@/lib/health-sections'
import type { SpeciesBrief } from '@/types/fish-health'
import type { HealthPageSummary } from '@/types/fish-health'

type Ctx = {
  fish: string
  tempRange: string | null
  nitrate: number | null
  tank: number | null
  marine: boolean
}

function ctx(species: SpeciesBrief, fish: string): Ctx {
  const e = (species.environment ?? {}) as unknown as Record<string, unknown>
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)
  const tMin = n(e.temp_min_c), tMax = n(e.temp_max_c)
  const water = String(species.water_type ?? '').toLowerCase()
  return {
    fish,
    tempRange: tMin !== null && tMax !== null ? tMin + '–' + tMax + ' °C' : null,
    nitrate: n(e.nitrate_ppm_max),
    tank: n(e.min_tank_liters),
    marine: water.includes('salt') || water.includes('marine'),
  }
}

const URGENCY_RANK: Record<string, number> = { emergency: 0, urgent: 1, monitor: 2 }

/**
 * 2026-12-01: species hubs were 657 words of link cards. The three blocks below
 * add the part a keeper needs before clicking through — what to test, which
 * problems need action today, and when to stop and get a vet — using the
 * species' own numbers. Same idea as the symptom playbooks, one level up.
 */
export function hubSections(species: SpeciesBrief, fish: string, pages: HealthPageSummary[], hrefFor: (slug: string) => string): SectionBlock[] {
  const c = ctx(species, fish)
  const byUrgency = [...pages].sort((a, b) => (URGENCY_RANK[a.urgency] ?? 3) - (URGENCY_RANK[b.urgency] ?? 3))
  const critical = byUrgency.slice(0, 5)
  const blocks: SectionBlock[] = []

  blocks.push({ type: 'h2', text: 'What to check before you treat ' + withArticle(c.fish) })
  blocks.push({
    type: 'p',
    text: 'Most ' + c.fish + ' symptoms are water before they are disease. Test in this order, and correct anything that is out of range before you open a medication:',
  })
  blocks.push({
    type: 'ul',
    items: [
      '**Ammonia and nitrite** — both must read zero. Any colour at all means the filter is not keeping up with the tank.',
      c.nitrate !== null
        ? '**Nitrate** — under ' + c.nitrate + ' ppm for this species. Above that, appetite, colour and healing all degrade.'
        : '**Nitrate** — keep it low; it is the slowest and most overlooked stressor in a stocked tank.',
      c.tempRange
        ? '**Temperature** — should sit inside ' + c.tempRange + '. A heater that drops overnight causes more clamping and curling than any infection.'
        : '**Temperature** — stable, and inside the range for this species.',
      c.marine
        ? '**Salinity and top-off** — a swing here looks exactly like disease: clamped fins, fast breathing, refusing food.'
        : '**What changed in the last week** — a new fish, a big water change, a filter clean, a cold night. One of these is usually the trigger.',
    ],
  })

  if (critical.length) {
    blocks.push({ type: 'h2', text: 'The ' + c.fish + ' problems that need action first' })
    blocks.push({
      type: 'p',
      text: 'These are the ones this species is most often seen with that carry an urgent or emergency rating. Start here if you are not sure which page applies.',
    })
    blocks.push({
      type: 'ul',
      items: critical.map((p) => {
        const tag = p.urgency === 'emergency' ? '**Emergency — act today.** ' : p.urgency === 'urgent' ? '**Urgent — within 24 hours.** ' : ''
        return tag + '[' + p.problem_name + '](' + hrefFor(p.slug) + ') — ' + (p.urgency === 'emergency' ? 'needs action the same day' : 'worth diagnosing today') + '.'
      }),
    })
  }

  blocks.push({ type: 'h2', text: 'If the water tests clean and the fish is still off' })
  blocks.push({
    type: 'p',
    text: 'Clean water is the first answer, not the only one. When the readings are right and the ' + c.fish + ' has not improved in two days, move to observation:',
  })
  blocks.push({
    type: 'ul',
    items: [
      '**Isolate it.** A separate tank or a breeder box lets you watch feeding and waste without dosing the whole community.',
      '**Keep the temperature steady** at the middle of ' + (c.tempRange || 'the species range') + ' — under-heating and swings hide as illness.',
      '**Feed lightly and watch.** Whether it eats, and what the waste looks like, is the single most useful diagnostic you have.',
      '**Photograph it.** A dated photo is the only way to tell a worsening lesion from one that is quietly healing.',
    ],
  })

  blocks.push({ type: 'h2', text: 'When ' + withArticle(c.fish) + ' needs a vet, not a water change' })
  blocks.push({
    type: 'ul',
    items: [
      'Scales standing out like a pinecone, with a swollen body — that is fluid, not food, and home treatment rarely works.',
      'The fish has not eaten for more than a week, or is losing weight behind the head despite eating.',
      'Breathing stays fast after the water tests clean and the surface is moving.',
      c.tank !== null
        ? 'More than one fish affected in the same ' + c.tank + ' L system — a shared cause, and usually the water.'
        : 'More than one fish affected at once — a shared cause, and usually the water.',
    ],
  })

  return blocks
}
