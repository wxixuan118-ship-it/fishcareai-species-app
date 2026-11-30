import type { SectionBlock } from '@/lib/health-sections'
import type { SpeciesBrief } from '@/types/fish-health'

type Ctx = {
  fish: string
  marine: boolean
  tempMin: number | null
  tempMax: number | null
  tempRange: string | null
  nitrate: number | null
  minTank: number | null
  hardness: string
  lifespan: string
  schooling: boolean
  small: boolean
}

function ctxOf(species: SpeciesBrief, fish: string): Ctx {
  const e = (species.environment ?? {}) as unknown as Record<string, unknown>
  const p = (species.physical ?? {}) as unknown as Record<string, unknown>
  const b = (species.behavior ?? {}) as unknown as Record<string, unknown>
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)
  const tMin = num(e.temp_min_c)
  const tMax = num(e.temp_max_c)
  const water = String(species.water_type ?? '').toLowerCase()
  return {
    fish,
    marine: water.includes('salt') || water.includes('marine'),
    tempMin: tMin,
    tempMax: tMax,
    tempRange: tMin !== null && tMax !== null ? tMin + '–' + tMax + ' °C' : null,
    nitrate: num(e.nitrate_ppm_max),
    minTank: num(e.min_tank_liters),
    hardness: typeof e.hardness_dgh === 'string' ? e.hardness_dgh : '',
    lifespan: typeof p.lifespan_years === 'string' ? p.lifespan_years : '',
    schooling: b.schooling === true,
    small: num(e.min_tank_liters) !== null ? (num(e.min_tank_liters) as number) <= 120 : true,
  }
}

function bloated(c: Ctx): SectionBlock[] {
  const fast = c.small ? '24–48 hours' : '2–3 days'
  const hard = c.small ? 'two' : 'three'
  const clear = c.small ? '2–3' : '3–4'
  return [
    { type: 'h2', text: 'Why a bloated ' + c.fish + ' is usually not a disease' },
    { type: 'p', text: 'A swollen belly on a ' + c.fish + ' is food, eggs, an obstruction or fluid — in that order of likelihood. Only the last one is an infection, and only the last one needs medication. Work through the checks below before you open a bottle: each one either explains the belly or sends you to the next.' },
    { type: 'h2', text: 'How to tell which kind of bloat you have' },
    { type: 'ul', items: [
      '**Ate in the last few hours, scales flat, behaving normally** — a food belly. It should be visibly smaller by the next morning.',
      '**Hard belly, no waste for ' + hard + ' days, fish still active** — an obstruction. This is the one that gets worse quickly.',
      '**Scales lifted like a pinecone, fish hanging back and off food** — dropsy: fluid from an internal infection. A different situation entirely.',
      '**Bloated in the middle but thin behind the gills, white stringy waste** — parasites, not food.',
    ].concat(c.small ? ['**A round female before spawning** — eggs: symmetrical, behaving normally, often with a partner nearby.'] : []) },
    { type: 'h2', text: 'What to do, by branch' },
    { type: 'ol', items: [
      '**Food.** Stop feeding the tank for ' + fast + '. A healthy ' + c.fish + ' handles this easily. Then feed a small amount of daphnia or a blanched pea, not a full meal.',
      '**Obstruction.** Same fast, plus a partial water change and extra surface movement. If nothing passes by day three, or the belly is hard to the touch, this needs a vet — a blocked gut does not clear on its own.',
      '**Dropsy.** Isolate, stop feeding, keep the water clean. Once the scales lift there is no reliable home cure; the honest goal is protecting the other fish and deciding on quality of life if the fish stops eating.',
      '**Parasites.** Needs a specific diagnosis before any treatment. A broad "internal parasite" product mostly adds stress and muddies the picture.',
    ] },
    { type: 'h2', text: 'What it probably is not' },
    { type: 'ul', items: [
      '**Swim bladder disorder** — that is a buoyancy problem (floating, sinking, listing), not a wide belly.',
      '**A contagious bloat** — dropsy is a symptom of an internal infection, not something that passes fish to fish.',
      '**Something a general tonic fixes** — no product corrects a food belly or an obstruction. Test ' + (c.marine ? 'salinity and the top-off routine' : 'ammonia and nitrite') + ' first.',
    ] },
    { type: 'h2', text: 'How long until it improves' },
    { type: 'ul', items: [
      'Food: **12–24 hours** after the fast starts.',
      'Obstruction: **' + clear + ' days** with fasting; no change by day three means vet.',
      'Dropsy: does not resolve, with or without treatment.',
      'Parasites: 1–2 weeks after the correct treatment.',
    ] },
    { type: 'h2', text: 'When a bloated ' + c.fish + ' needs help' },
    { type: 'ul', items: [
      'Scales lifted, fish isolated and not eating — isolate today.',
      'Hard belly with no waste for three days.',
      'Weight loss behind the head alongside the swollen belly.',
      c.nitrate !== null
        ? 'Several fish bloated at once — test the water first; nitrate above ' + c.nitrate + ' ppm is the usual shared cause.'
        : 'Several fish bloated at once — test the water before anything else.',
    ] },
  ]
}

function whiteSpots(c: Ctx): SectionBlock[] {
  const heatSafe = c.tempMax !== null && c.tempMax >= 28 && !c.marine
  return [
    { type: 'h2', text: 'Why a ' + c.fish + ' shows white spots' },
    { type: 'p', text: 'White spots are a shape, not a diagnosis. On a ' + c.fish + ' they are almost always one of four things, and only the first one responds to raising the temperature. Decide which you are looking at before treating, because the treatments are not interchangeable.' },
    { type: 'h2', text: 'How to tell which kind of spot you have' },
    { type: 'ul', items: [
      '**Countable grains, like salt, scattered over body and fins; the fish flashes** — ' + (c.marine ? 'marine ich (Cryptocaryon) or velvet' : 'freshwater ich (Ichthyophthirius)') + '.',
      '**Fine dust that makes the fish look powdered, breathing fast** — velvet. Harder to see, harder to clear, and it hits the gills.',
      '**Irregular raised patches around the eyes and head, water not clean** — epistylis. A water problem wearing a disease costume.',
      '**Cauliflower-like clusters on fin edges that grow slowly** — lymphocystis: viral, self-limiting, and no treatment works.',
      '**A cottony tuft sitting on a wound or a torn fin** — fungus on damaged tissue.',
    ] },
    { type: 'h2', text: 'What to do, by branch' },
    { type: 'ol', items: c.marine
      ? [
          '**Marine spots.** Do not raise the temperature. Treat as a quarantine problem: a separate tank, and a diagnosis from a vet or an experienced marine keeper — copper and chloroquine are prescription decisions, and both are lethal to invertebrates if dosed into a reef.',
          '**Velvet in a marine tank.** Same route, faster: velvet kills within days. Isolate and get a diagnosis the same day.',
          '**Lymphocystis.** Nothing. Keep the water clean and wait; it can take weeks.',
          '**Fungus on a wound.** Clean water and a diagnosis; the wound, not the fungus, is the problem.',
        ]
      : [
          heatSafe
            ? '**Ich.** Raise the temperature to 28–30 °C over a day, hold it for two full weeks, add an airstone, and vacuum the substrate every second day. That interrupts the parasite where it is vulnerable.'
            : '**Ich.** Hold the temperature at the top of this species range (not above it) and focus on substrate cleaning and water changes; heat alone is not safe for this fish.',
          '**Velvet.** Same direction but longer — velvet is easy to declare cured too early. Two to three weeks, not one.',
          '**Epistylis.** Fix the water: partial changes, lower nitrate, filter media rinsed in tank water. It recedes once the load drops.',
          '**Lymphocystis.** Nothing; it resolves on its own over weeks to months.',
        ] },
    { type: 'h2', text: 'What it probably is not' },
    { type: 'ul', items: [
      '**A bacterial infection** — bacteria do not produce countable white grains.',
      '**Gas bubbles** — micro-bubbles from a cold water change look spotty and clear within hours.',
      '**Something to treat with a dye** — malachite green and formalin work on ich, but they are harsh, they stain, and they are not needed if the tank is cleaned and the temperature managed.',
    ] },
    { type: 'h2', text: 'How long until it improves' },
    { type: 'ul', items: [
      'Ich: spots gone in **5–7 days**, treatment for **14** — stopping at the spots is the classic reinfection.',
      'Velvet: **2–3 weeks**.',
      'Epistylis: about a week after nitrate comes down.',
      'Lymphocystis: weeks to months.',
    ] },
    { type: 'h2', text: 'When a ' + c.fish + ' with spots needs help' },
    { type: 'ul', items: [
      'Spots on the gills with laboured breathing — treat today.',
      'No improvement after a week at the correct temperature — the diagnosis is wrong.',
      'More than half the tank affected: treat the tank, not individual fish.',
      c.nitrate !== null
        ? 'Repeated outbreaks — check nitrate and the water change routine; above ' + c.nitrate + ' ppm, the tank is the problem.'
        : 'Repeated outbreaks — check the water change routine before treating again.',
    ] },
  ]
}

function losingColor(c: Ctx): SectionBlock[] {
  return [
    { type: 'h2', text: 'Why a ' + c.fish + ' loses colour' },
    { type: 'p', text: 'Colour is the cheapest thing for a fish to give up: pigment sits behind the skin and is the first system to shut down when the fish is stressed. That is why fading is rarely a disease on its own — it is a signal that something upstream is wrong, usually the water.' },
    { type: 'h2', text: 'How to tell which cause it is' },
    { type: 'ul', items: [
      '**Faded plus clamped fins, hanging near the surface** — water quality. Test ammonia and nitrite before anything else.',
      '**Pale and shimmying, fins tight, appetite normal** — ' + (c.hardness ? 'chemistry: this species wants ' + c.hardness + ', and soft water shows up exactly like this.' : 'water chemistry: pH and hardness drifting out of the range this species needs.'),
      '**Dusty or speckled in oblique light** — velvet or early ich; the colour goes before the spots are obvious.',
      '**Gradual fading over months in an old fish** — age. The lifespan for this species is ' + (c.lifespan || 'a few years') + ', so check where yours sits.',
      '**One fish pale, the rest normal** — social stress: harassment, a new tank mate, or being lowest in the pecking order.',
    ] },
    { type: 'h2', text: 'What to do, by branch' },
    { type: 'ol', items: [
      '**Water.** Partial changes until ammonia and nitrite are zero and nitrate is down' + (c.nitrate !== null ? ' below ' + c.nitrate + ' ppm' : '') + '. Do not clean filter media under the tap.',
      '**Chemistry.** Raise hardness gradually with crushed coral or an aragonite substrate rather than liquid buffers, and keep temperature inside ' + (c.tempRange || 'the species range') + '.',
      '**Parasites.** Treat the tank, not the fish; both ich and velvet spread before they are visible.',
      '**Age or diet.** Nothing to cure. A varied diet with carotenoids slows fading in older fish, but it will not reverse it.',
    ] },
    { type: 'h2', text: 'What it probably is not' },
    { type: 'ul', items: [
      '**A disease that needs medication** — no product restores colour lost to water, chemistry or age.',
      '**A sign the fish is dying** — a pale fish that still eats and swims is stressed, and stress is fixable.',
      '**Normal nocturnal pallor** — many fish lighten in the dark; colour that returns within an hour of the lights coming on is not a symptom.',
    ] },
    { type: 'h2', text: 'How long until it improves' },
    { type: 'ul', items: [
      'Water: days after the readings are stable.',
      'Chemistry: **1–2 weeks**, and it must stay correct — one water change will not hold it.',
      'Parasites: 1–2 weeks after correct treatment.',
      'Age: permanent.',
    ] },
    { type: 'h2', text: 'When a fading ' + c.fish + ' needs help' },
    { type: 'ul', items: [
      'Colour loss with weight loss and a curved spine — isolate; that combination points to mycobacteriosis.',
      'Several fish fading at once — a shared cause, so test the water before treating individuals.',
      'Pale with open sores or a swollen abdomen — treat as an infection, not a water problem.',
    ] },
  ]
}

function notEating(c: Ctx): SectionBlock[] {
  const tolerance = c.small ? 'several days to a week' : 'one to two weeks'
  return [
    { type: 'h2', text: 'Why a ' + c.fish + ' stops eating' },
    { type: 'p', text: 'Refusing food is normal far more often than it is illness. A ' + c.fish + ' that has been moved, chilled, or is guarding eggs will fast for days and come back to food as if nothing happened. The cases that matter are the ones with a second sign.' },
    { type: 'h2', text: 'How to tell which one it is' },
    { type: 'ul', items: [
      '**Recent move, new tank, new tank mate** — stress. This is the most common reason and it resolves on its own.',
      '**Temperature below ' + (c.tempRange || 'the species range') + ' or swinging overnight** — appetite follows temperature, and a failed heater is behind a surprising share of hunger strikes.',
      '**Ammonia or nitrite above zero** — a spike kills appetite before it kills the fish.',
      '**Takes food and spits it out** — a mechanical problem: mouth, throat or a damaged jaw, not appetite.',
      '**Thin behind the head, white stringy waste** — parasites, and it has probably been off food for weeks, not days.',
      '**Guarding a spawning site** — breeding fast. Do not move the fish, do not intervene.',
    ] },
    { type: 'h2', text: 'What to do, by branch' },
    { type: 'ol', items: [
      '**Stress or cold.** Fix the temperature first, keep the light schedule normal, and offer a small amount of a favourite food once a day. Do not flood the tank with food to tempt it — that fouls the water and makes it worse.',
      '**Water.** Partial changes until ammonia and nitrite are zero' + (c.nitrate !== null ? ' and nitrate is under ' + c.nitrate + ' ppm' : '') + '.',
      '**Mouth injury.** Check for damage after a fight or a jump. Soft food, clean water, one to two weeks.',
      '**Parasites.** Needs a diagnosis before treatment; do not dose blind.',
    ] },
    { type: 'h2', text: 'What it probably is not' },
    { type: 'ul', items: [
      '**An emergency after a week** — a healthy adult ' + c.fish + ' tolerates ' + tolerance + ' without lasting harm.',
      '**A reason to force-feed** — force-feeding causes more damage than the fast.',
      '**A disease you can see** — if there are no spots, no wasting and no white waste, the water is the likelier culprit.',
    ] },
    { type: 'h2', text: 'How long until it improves' },
    { type: 'ul', items: [
      'After a move: **3–10 days**.',
      'Cold water: appetite returns **2–3 days** after the temperature is right.',
      'Water quality: **a few days** after readings are stable.',
      'Parasites or mouth injury: **1–2 weeks** with correct treatment.',
    ] },
    { type: 'h2', text: 'When a ' + c.fish + ' not eating needs help' },
    { type: 'ul', items: [
      'No food for more than two weeks, or visible weight loss behind the head.',
      'Eating and spitting repeatedly for several days.',
      'Laboured breathing or hanging at the surface — that is water or gills, and it is urgent.',
    ] },
  ]
}

function rapidBreathing(c: Ctx): SectionBlock[] {
  return [
    { type: 'h2', text: 'Why a ' + c.fish + ' breathes fast' },
    { type: 'p', text: 'Breathing rate is the earliest visible sign of a water problem, because gills have to work against whatever is in the water. Before treating anything, decide between too little oxygen, an irritant, and damaged gills — they look identical from the outside and need different answers.' },
    { type: 'h2', text: 'How to tell which one it is' },
    { type: 'ul', items: [
      '**Gasping at the surface, other fish doing the same** — low oxygen. Warm water holds less, and the surface is where the oxygen is.',
      '**Fast breathing with clamped fins, on or near the bottom** — ammonia or nitrite irritation.',
      '**Started within hours of a water change** — chlorine or a temperature difference, not disease.',
      '**Fast breathing plus flashing, after a new arrival** — gill parasites or velvet.',
      '**Fast breathing in an otherwise well-kept tank, only one fish** — gill damage from an earlier spike, which improves slowly rather than worsening.',
    ] },
    { type: 'h2', text: 'What to do, by branch' },
    { type: 'ol', items: [
      '**Low oxygen.** Increase surface movement — point the outlet at the surface or add an airstone. If the tank is at the top of ' + (c.tempRange || 'its range') + ', nudging it down a degree helps.',
      '**Ammonia or nitrite.** Change 30–50% with dechlorinated water at tank temperature, and do not rinse filter media in tap water.',
      '**Chlorine.** Dose a dechlorinator now, again if unsure. Damage caught the same day usually reverses.',
      '**Parasites.** Quarantine and get a diagnosis; gill flukes need a specific treatment.',
    ] },
    { type: 'h2', text: 'What it probably is not' },
    { type: 'ul', items: [
      '**"He is just active"** — a sudden change in breathing rate is a signal, not a personality trait.',
      '**Ich** — that shows as spots; breathing alone is not ich.',
      '**Something aeration alone fixes** — aeration does nothing for ammonia. Test before waiting.',
    ] },
    { type: 'h2', text: 'How long until it improves' },
    { type: 'ul', items: [
      'Oxygen: **minutes to hours** after the surface is broken.',
      'Ammonia or chlorine: **1–3 days** once the water is right.',
      'Gill parasites: **1–2 weeks** after correct treatment.',
      'Chronic gill damage: weeks, and some scarring is permanent.',
    ] },
    { type: 'h2', text: 'When a ' + c.fish + ' breathing fast needs help' },
    { type: 'ul', items: [
      'Lying on its side, losing colour, or gasping with an airstone running — emergency.',
      'Ammonia still above zero after two water changes — the filter is not cycled; stop feeding and fix the cycle.',
      c.marine ? 'Salinity off after a top-off mistake — correct it slowly, not in one go.' : 'Gills bleeding or visibly swollen — veterinary assessment.',
    ] },
  ]
}
function lethargic(c: Ctx): SectionBlock[] {
  const shortLived = /(^|\D)(2|3|4)(–|-)?(\d+)?\s*year/i.test(c.lifespan)
  return [
    { type: 'h2', text: 'Why a ' + c.fish + ' is lethargic' },
    { type: 'p', text: 'Lethargy is the least specific symptom there is: almost every cause of illness looks like a fish that stops doing things. That is why the first three checks are all water — they are cheap, they rule out the most common causes, and they rule them out in minutes.' },
    { type: 'h2', text: 'How to tell which cause it is' },
    { type: 'ul', items: [
      '**One fish slow, the rest normal** — an individual problem: injury, parasites, or that fish being harassed.',
      '**Several fish slow at once** — water. Test ammonia and nitrite before looking at any fish.',
      '**Slow plus clamped fins and a temperature drop** — cold. The species range is ' + (c.tempRange || 'given in the table above') + '.',
      '**Slow plus wasting despite eating** — parasites, usually with stringy white waste.',
      '**Slow plus pale patches and frayed fins** — columnaris; this one moves in hours, not weeks.',
      shortLived
        ? '**A fish near the end of its span** — the lifespan for this species is ' + c.lifespan + ', and old age is a legitimate explanation, not a failure.'
        : '**A gradual slowdown over months** — age or chronic water quality, not an acute infection.',
    ] },
    { type: 'h2', text: 'What to do, by branch' },
    { type: 'ol', items: [
      '**Water.** Partial changes until ammonia and nitrite are zero' + (c.nitrate !== null ? ' and nitrate is under ' + c.nitrate + ' ppm' : '') + '.',
      '**Temperature.** Bring it into ' + (c.tempRange || 'range') + ' slowly and keep it stable; a controller is worth more than a bigger heater.',
      '**Parasites.** Needs a diagnosis; a general "tonic" wastes the fish\'s remaining energy.',
      '**Columnaris.** Acts fast. Isolate and get a diagnosis the same day.',
    ] },
    { type: 'h2', text: 'What it probably is not' },
    { type: 'ul', items: [
      '**"Just resting"** — resting fish still feed and respond; a fish stuck in one spot is not resting.',
      '**A swim bladder problem** — that is buoyancy, not general slowness.',
      '**Something salt fixes** — salt is not a general tonic, and it stresses small fish.',
    ] },
    { type: 'h2', text: 'How long until it improves' },
    { type: 'ul', items: [
      'Water: **1–3 days** after readings are stable.',
      'Temperature: about **2 days**.',
      'Parasites: 1–2 weeks after correct treatment.',
      'Columnaris: hours to days — this one does not wait.',
    ] },
    { type: 'h2', text: 'When a lethargic ' + c.fish + ' needs help' },
    { type: 'ul', items: [
      'Pale patches plus frayed fins — treat as columnaris today.',
      'Weight loss despite eating — parasites.',
      'Several fish affected at once — test the water before anything else.',
    ] },
  ]
}

function darting(c: Ctx): SectionBlock[] {
  return [
    { type: 'h2', text: 'Why a ' + c.fish + ' darts' },
    { type: 'p', text: 'Darting and rubbing is scratching. A fish that shoots across the tank and scrapes against a plant is trying to get something off its skin — that is an irritation, not a mood. The order to check is water, temperature, parasites, and only then anything exotic.' },
    { type: 'h2', text: 'How to tell which one it is' },
    { type: 'ul', items: [
      '**Started after a water change** — chlorine, or a temperature difference between new and old water.',
      '**Darting at plants and decor, not the glass** — irritation: ammonia, nitrite, or parasites.',
      '**Darting only at its own reflection, flaring** — territory, not disease. Cover the mirrored side.',
      '**Darting after the heater or filter was touched** — stray voltage from a failing component is real and under-diagnosed.',
      '**Darting plus dust or spots in oblique light** — velvet or early ich; the irritation comes before the spots.',
    ] },
    { type: 'h2', text: 'What to do, by branch' },
    { type: 'ol', items: [
      '**Water.** Partial change with dechlorinated water at tank temperature, then test daily. Most cases settle within 48 hours.',
      '**Temperature.** Stabilise inside ' + (c.tempRange || 'the species range') + '; avoid the overnight dip.',
      '**Parasites.** Treat for the specific parasite rather than a broad cure, and check the label for scaleless or sensitive species.',
      '**Stray voltage.** Switch the heater and filter off one at a time and watch. Replace the faulty one; a grounding probe is the backup.',
    ] },
    { type: 'h2', text: 'What it probably is not' },
    { type: 'ul', items: [
      '**Play behaviour** — darting with scraping is scratching; darting at feeding time is feeding.',
      '**A swim bladder problem** — that is buoyancy, not speed.',
      '**Fin rot** — visible on the fins, and not a cause of darting.',
    ] },
    { type: 'h2', text: 'How long until it improves' },
    { type: 'ul', items: [
      'Water or chlorine: **24–48 hours**.',
      'Temperature: **1–2 days**.',
      'Parasites: **1–2 weeks** with the right treatment.',
      'Stray voltage: immediately after the faulty equipment is replaced.',
    ] },
    { type: 'h2', text: 'When a darting ' + c.fish + ' needs help' },
    { type: 'ul', items: [
      'Darting with clamped fins and no appetite, and the water tests clean.',
      'Darting that continues after a full water change and stable temperature.',
      'Any sign of spots, dust, or gill flaring.',
    ] },
  ]
}

function hiding(c: Ctx): SectionBlock[] {
  return [
    { type: 'h2', text: 'Why a ' + c.fish + ' hides' },
    { type: 'p', text: 'Hiding is a stress response with a short list of causes. The useful question is not "why is it hiding" but "what changed" — new tank, new tank mate, a bully, a temperature drop, or a fish that is simply nocturnal by nature.' },
    { type: 'h2', text: 'How to tell which one it is' },
    { type: 'ul', items: [
      '**New tank or recent move** — normal. Fish hide until they learn the tank; give it days, not hours.',
      '**Hides all day, active at night** — possibly normal for the species; check whether it is described as nocturnal before treating it.',
      '**One fish chased whenever it comes out** — harassment. Watch the tank at feeding time, which is when the hierarchy is settled.',
      c.schooling
        ? '**Kept alone or in a pair** — this species schools. A lone ' + c.fish + ' hides; six or more changes the behaviour more than any product.'
        : '**Kept with much larger or boisterous tank mates** — intimidation, even without visible chasing.',
      '**Hiding plus clamped fins and slow breathing** — water or temperature, not shyness.',
    ] },
    { type: 'h2', text: 'What to do, by branch' },
    { type: 'ol', items: [
      '**New tank.** Leave the lights on a normal schedule, add cover (plants, driftwood), and feed lightly near the hiding spot. Most fish settle within a week.',
      '**Bullying.** Rearrange the decor to break established territories, or move the aggressor out. Adding hides does not stop a determined bully.',
      c.schooling
        ? '**Group size.** Bring the school to six or more; this is the single most effective change for a hiding schooling fish.'
        : '**Tank mates.** Check the size and temperament mix; a fish that is outclassed will stay hidden permanently.',
      '**Water or temperature.** Test ammonia, nitrite and temperature; correct anything outside ' + (c.tempRange || 'the species range') + '.',
    ] },
    { type: 'h2', text: 'What it probably is not' },
    { type: 'ul', items: [
      '**Illness** — a sick fish usually sits in the open, ignoring everything; a hiding fish that eats is usually stressed, not sick.',
      '**A reason to medicate** — there is no treatment for shyness, and medication adds stress.',
      '**Permanent** — most hiding resolves in one to two weeks once the cause is removed.',
    ] },
    { type: 'h2', text: 'How long until it improves' },
    { type: 'ul', items: [
      'New tank: **3–10 days**.',
      'Harassment: days after the aggressor is removed.',
      'Group size: **about a week** after the school is complete.',
      'Water or temperature: days after the readings are stable.',
    ] },
    { type: 'h2', text: 'When a hiding ' + c.fish + ' needs help' },
    { type: 'ul', items: [
      'Hiding plus not eating for more than a week.',
      'Hiding plus weight loss, white waste, or laboured breathing.',
      'Wounds or missing scales on a fish that is being chased.',
    ] },
  ]
}

const PLAYBOOKS: Record<string, (c: Ctx) => SectionBlock[]> = {
  bloated,
  'white-spots': whiteSpots,
  'losing-color': losingColor,
  'not-eating': notEating,
  'rapid-breathing': rapidBreathing,
  lethargic,
  darting,
  hiding,
}

/**
 * 2026-11-30: hand-written judgement per symptom, rendered with the species'
 * own numbers. One playbook covers ~250 pages; the species layer (SpeciesFacts)
 * supplies the parameters that make each page different.
 */
export function playbookFor(problemSlug: string, species: SpeciesBrief, fish: string): SectionBlock[] | null {
  const build = PLAYBOOKS[problemSlug]
  return build ? build(ctxOf(species, fish)) : null
}

export const PLAYBOOK_SLUGS = Object.keys(PLAYBOOKS)
