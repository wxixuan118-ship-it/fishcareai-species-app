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
function paleColor(c: Ctx): SectionBlock[] {
  return [
    { type: 'h2', text: 'Why a ' + c.fish + ' goes pale' },
    { type: 'p', text: 'Pallor is a stress response before it is a disease: fish pale when blood flow to the skin drops, and that happens with bad water, cold, parasites, or simply being at the bottom of the tank hierarchy. Treat it as a question — pale compared with what? — and check the water before the fish.' },
    { type: 'h2', text: 'How to tell which cause it is' },
    { type: 'ul', items: [
      '**Whole fish pale, fins clamped, hanging near the surface** — water or temperature.',
      '**Pale with a dusty or powdered look in oblique light** — velvet; it strips colour before it shows spots.',
      '**Pale patches rather than overall pallor** — injury, columnaris, or a healing wound.',
      '**Pale and thin despite eating** — parasites or mycobacteriosis.',
      '**Pale only at night, colour back within an hour of lights on** — normal, not a symptom.',
      '**One old fish faded over months** — age; this species lives ' + (c.lifespan || 'a few years') + '.',
    ] },
    { type: 'h2', text: 'What to do, by branch' },
    { type: 'ol', items: [
      '**Water.** Partial changes until ammonia and nitrite read zero' + (c.nitrate !== null ? ' and nitrate is under ' + c.nitrate + ' ppm' : '') + '.',
      '**Temperature.** Bring it into ' + (c.tempRange || 'the species range') + ' and hold it there; pallor from cold reverses within days.',
      '**Parasites.** Treat the tank for the specific parasite; velvet and ich both spread before they are visible.',
      '**Diet and age.** A varied diet slows fading but does not reverse it. Do not medicate an old fish.',
    ] },
    { type: 'h2', text: 'What it probably is not' },
    { type: 'ul', items: [
      '**A disease on its own** — pallor is a symptom; the cause is upstream.',
      '**Something antibiotics fix** — most pallor is water, temperature or parasites.',
      '**Permanent** — colour returns in most non-age cases once the cause is corrected.',
    ] },
    { type: 'h2', text: 'How long until it improves' },
    { type: 'ul', items: [
      'Water or temperature: **2–5 days**.',
      'Parasites: 1–2 weeks after correct treatment.',
      'Wounds: colour returns as the skin heals, 2–4 weeks.',
      'Age: no change.',
    ] },
    { type: 'h2', text: 'When a pale ' + c.fish + ' needs help' },
    { type: 'ul', items: [
      'Pallor plus weight loss plus a curved spine — isolate; treat as mycobacteriosis until proven otherwise.',
      'Several fish pale at once — a shared water cause; test before treating individuals.',
      'Pale with open sores, frayed fins or rapid breathing — an infection, not a water problem.',
    ] },
  ]
}

function aggressive(c: Ctx): SectionBlock[] {
  return [
    { type: 'h2', text: 'Why a ' + c.fish + ' is being aggressive' },
    { type: 'p', text: 'Aggression is behaviour before it is pathology. Almost every case comes down to space, territory, sex ratio, or a tank mate that cannot take the pressure — and the fix is a stocking change, not a treatment. Medication does nothing for a fish defending a territory.' },
    { type: 'h2', text: 'How to tell which situation it is' },
    { type: 'ul', items: [
      '**One fish chasing everything at feeding time** — normal hierarchy, unless there are wounds.',
      '**Constant pursuit of one individual, which now hides or clamps** — bullying; that fish is being prevented from feeding.',
      '**Two fish circling, flaring, lip-locking** — a territory or spawning dispute, often one pairing and one intruder.',
      '**Aggression after a new arrival** — the established fish defending a territory it learned before the newcomer existed.',
      c.schooling
        ? '**Nipping in a group kept below six** — schooling fish with too few of their own kind redirect aggression at tank mates.'
        : '**Aggression in a tank that is too small for the adult size** — a fish that cannot hold a territory will fight for the one it has.',
    ] },
    { type: 'h2', text: 'What to do, by branch' },
    { type: 'ol', items: [
      '**Re-scape the tank.** Move decor and plants before adding fish; it resets territories and is the cheapest fix there is.',
      '**Separate the target.** Move the bullied fish out, or the aggressor — either way, do not wait for wounds.',
      '**Check the group.** ' + (c.schooling ? 'Bring schooling fish to six or more so aggression is spread.' : 'Check the adult size of every fish against the tank: ' + (c.minTank ? 'this species alone needs ' + c.minTank + ' L.' : 'most aggression is an adult-size problem.')),
      '**Feed properly.** Hungry fish are more aggressive; feed twice daily in amounts the tank clears in under two minutes.',
    ] },
    { type: 'h2', text: 'What it probably is not' },
    { type: 'ul', items: [
      '**A disease** — there is no treatment for aggression, and medication only adds stress.',
      '**Something that settles on its own** — it settles after the stocking changes, not with time.',
      '**A reason to add a "dither fish"** — that works for shy fish, not for a fish that is already attacking.',
    ] },
    { type: 'h2', text: 'How long until it improves' },
    { type: 'ul', items: [
      'After a re-scape: **days**, though the hierarchy is renegotiated each time.',
      'After removing the aggressor: immediately for the target fish.',
      'Breeding pairs: until the brood is gone.',
    ] },
    { type: 'h2', text: 'When aggressive behaviour needs help' },
    { type: 'ul', items: [
      'Wounds, missing scales or torn fins — intervene today; secondary infection follows.',
      'A fish that has stopped eating and stays hidden — the damage is already done.',
      'Aggression that continues after re-scaping and separation — the stocking plan is wrong for this tank.',
    ] },
  ]
}

function blackSpots(c: Ctx): SectionBlock[] {
  return [
    { type: 'h2', text: 'Why a ' + c.fish + ' shows black spots' },
    { type: 'p', text: 'Black is the least alarming colour change in fish. Most black spots are pigment, a healing scar, or a bruise; the one genuine parasite (black spot disease) needs snails and a fish-eating bird to complete its cycle, which is why it is common in ponds and rare indoors.' },
    { type: 'h2', text: 'How to tell which it is' },
    { type: 'ul', items: [
      '**Flat, part of the pattern, present since you bought the fish** — normal pigmentation. Compare with an older photo.',
      '**Dark patch where an injury or ammonia burn healed** — melanosis: new skin is dark, then fades over weeks.',
      '**Raised dots like grains of sand, spreading across the body** — black spot disease (*Neascus*); possible only if the tank has snails.',
      '**Dark bruises on one side, near a wound** — fighting, not disease.',
      '**Whole fish darker with dull colour** — water quality or stress, not spots.',
    ] },
    { type: 'h2', text: 'What to do, by branch' },
    { type: 'ol', items: [
      '**Pattern.** Nothing. Take a photo now so future changes are comparable.',
      '**Healing scar.** Clean water and time; two to four weeks to fade.',
      '**Suspected *Neascus*.** Remove the snail population, which is the intermediate host; the parasite cannot complete its cycle without the bird, so it dies out.',
      '**Bruises.** Find the aggressor; the spots resolve once the fighting stops.',
    ] },
    { type: 'h2', text: 'What it probably is not' },
    { type: 'ul', items: [
      '**Ich** — white, not black.',
      '**Velvet** — gold dust, not black dots.',
      '**Something to medicate** — there is no routine treatment for pigmentation, and none is needed.',
    ] },
    { type: 'h2', text: 'How long until it improves' },
    { type: 'ul', items: [
      'Pattern: permanent, and not a problem.',
      'Healing scar: **2–4 weeks**.',
      'Water-related darkening: **1–2 weeks** after the readings are stable.',
    ] },
    { type: 'h2', text: 'When black spots need help' },
    { type: 'ul', items: [
      'Raised spots spreading, with a fish that stops eating.',
      'Spots with open ulcers or fin rot — that is an infection on top.',
      'Sudden darkening plus lethargy — check the water first, then treat as illness.',
    ] },
  ]
}

function curledBody(c: Ctx): SectionBlock[] {
  return [
    { type: 'h2', text: 'Why a ' + c.fish + ' has a curved body' },
    { type: 'p', text: 'A bent spine is either structural or temporary. Structural curvature — breeding, a developmental defect, an old injury — never straightens. Temporary curvature comes from cold, bad water or a shock, and does reverse. The first job is deciding which one you are looking at.' },
    { type: 'h2', text: 'How to tell which it is' },
    { type: 'ul', items: [
      '**Curve developed gradually as the fish grew, appetite and swimming normal** — structural: genetics or development.',
      '**Curve appeared suddenly, after a cold change or a move** — temperature shock or injury; often reversible.',
      '**Curve with wasting despite eating** — mycobacteriosis; the one that progresses.',
      '**Curve plus clamped fins and a fish that hangs** — water quality first.',
      '**Curve in one fish only, others normal** — individual history, not the tank.',
    ] },
    { type: 'h2', text: 'What to do, by branch' },
    { type: 'ol', items: [
      '**Cold or shock.** Bring the temperature into ' + (c.tempRange || 'range') + ' over a day, not at once, and hold it stable. Many fish recover posture within 48 hours.',
      '**Water.** Partial changes until ammonia and nitrite are zero' + (c.nitrate !== null ? ' and nitrate is under ' + c.nitrate + ' ppm' : '') + '.',
      '**Structural curvature.** Nothing to correct. Lower the water slightly or add cover so the fish can rest near the surface, keep the filter gentle, and feed food that is easy to catch.',
      '**Suspected mycobacteriosis.** Isolate; do not share water or equipment; wash hands after contact. There is no reliable cure, so the decision becomes quality of life.',
    ] },
    { type: 'h2', text: 'What it probably is not' },
    { type: 'ul', items: [
      '**Swim bladder disease** — that is buoyancy, not spinal shape.',
      '**Something antibiotics fix** — most curvature is not bacterial.',
      '**Contagious in an indoor tank** — mycobacteriosis is the exception and the reason to isolate.',
    ] },
    { type: 'h2', text: 'How long until it improves' },
    { type: 'ul', items: [
      'Cold or shock: **about 48 hours**.',
      'Water quality: **1–2 weeks**.',
      'Structural: never; the goal is comfort.',
      'Mycobacteriosis: progressive.',
    ] },
    { type: 'h2', text: 'When a curved ' + c.fish + ' needs help' },
    { type: 'ul', items: [
      'Curve plus weight loss plus normal appetite — isolate and get a diagnosis.',
      'Several fish bending at once — test temperature and nitrate immediately.',
      'The fish cannot hold position or feed — quality-of-life decision.',
    ] },
  ]
}
function fuzzyGrowth(c: Ctx): SectionBlock[] {
  return [
    { type: 'h2', text: 'Why a ' + c.fish + ' has a fuzzy growth' },
    { type: 'p', text: 'Anything fuzzy is a growth on tissue that was already damaged — fungus colonises dead skin and dead fin edges, it does not break healthy skin. So the useful question is not "what is the fuzz" but "what caused the wound underneath".' },
    { type: 'h2', text: 'How to tell which it is' },
    { type: 'ul', items: [
      '**Cottony tuft on a torn fin, a scrape or a bite** — fungus (*Saprolegnia*) on damaged tissue.',
      '**Whitish saddle across the back with frayed fins, breathing fast** — columnaris, which is bacterial and much faster than fungus.',
      '**Cauliflower-like clusters on fin edges, growing slowly** — lymphocystis: viral, self-limiting.',
      '**Many small tufts appearing at once after a water problem** — fungus spreading on skin damaged by ammonia.',
    ] },
    { type: 'h2', text: 'What to do, by branch' },
    { type: 'ol', items: [
      '**Fungus on a wound.** Fix the wound: clean water, partial changes, lower nitrate, and remove whatever is nipping. Fungus clears when the tissue beneath heals.',
      '**Columnaris.** Acts in hours. Isolate and get a diagnosis the same day — this is not a wait-and-see condition.',
      '**Lymphocystis.** Nothing; keep the water clean and wait weeks.',
      '**Ammonia damage.** Partial changes until ammonia reads zero, then let the skin recover. Do not add medication on top of ammonia stress.',
    ] },
    { type: 'h2', text: 'What it probably is not' },
    { type: 'ul', items: [
      '**A primary infection** — fungus is nearly always secondary.',
      '**Something salt fixes** — salt does not repair damaged tissue and stresses scaleless fish.',
      '**Contagious by itself** — the fungus spreads to damaged tissue, not to intact fish.',
    ] },
    { type: 'h2', text: 'How long until it improves' },
    { type: 'ul', items: [
      'Fungus on a small wound: **1–2 weeks** once the water is right.',
      'Columnaris: hours to days — this is the one that does not wait.',
      'Lymphocystis: weeks to months.',
    ] },
    { type: 'h2', text: 'When a fuzzy growth needs help' },
    { type: 'ul', items: [
      'Fuzz spreading quickly, or the fish stops eating — treat as columnaris until disproven.',
      'Wounds that reopen — find the nipper or the sharp decor.',
      'White patches over the gills or mouth — urgent.',
    ] },
  ]
}

function jumping(c: Ctx): SectionBlock[] {
  return [
    { type: 'h2', text: 'Why a ' + c.fish + ' jumps' },
    { type: 'p', text: 'Jumping is an escape behaviour. In a covered tank it is almost always water or chemistry driving the fish to leave; in an open tank it is a lid problem waiting to happen. Work out which before assuming the fish is playing.' },
    { type: 'h2', text: 'How to tell which it is' },
    { type: 'ul', items: [
      '**Jumping repeatedly at the surface, gasping** — low oxygen or high ammonia; both push fish to the water line.',
      '**Jumping at the glass or lid when you approach** — startle response; common in new or shy fish.',
      '**One fish jumping, tank mates calm** — that fish is being chased.',
      '**Jumping after a water change** — chlorine, temperature difference, or a pH shift.',
      '**Jumping at night, no other signs** — some species are natural jumpers; check whether yours is one before treating.',
    ] },
    { type: 'h2', text: 'What to do, by branch' },
    { type: 'ol', items: [
      '**Water and oxygen.** Test ammonia and nitrite; add surface movement. Correct anything outside ' + (c.tempRange || 'the species range') + '.',
      '**Lid.** A lid is not optional for a jumping fish; even a partial cover stops the injury that follows.',
      '**Harassment.** Identify the chaser and separate; a cornered fish jumps.',
      '**Startle.** Reduce traffic past the tank, keep the light schedule steady, and add cover so the fish has somewhere to retreat.',
    ] },
    { type: 'h2', text: 'What it probably is not' },
    { type: 'ul', items: [
      '**Play** — fish do not jump for fun; they jump to escape something.',
      '**A disease in itself** — jumping is a symptom of the water or the company.',
      '**Something a lid alone fixes** — a lid stops the injury, not the cause.',
    ] },
    { type: 'h2', text: 'How long until it stops' },
    { type: 'ul', items: [
      'Water or oxygen: **hours to a day** after correction.',
      'Harassment: immediately after separation.',
      'Startle: **a few days** as the fish settles.',
    ] },
    { type: 'h2', text: 'When a jumping ' + c.fish + ' needs help' },
    { type: 'ul', items: [
      'Any fish that has jumped out — check for damage and return it to clean water quickly.',
      'Jumping plus gasping — treat as an oxygen or ammonia emergency today.',
      'Repeated jumping despite a lid and clean water — the tank is wrong for this species.',
    ] },
  ]
}

function cloudyEyes(c: Ctx): SectionBlock[] {
  return [
    { type: 'h2', text: 'Why a ' + c.fish + ' has cloudy eyes' },
    { type: 'p', text: 'Cloudiness is a change in the cornea, and it has three common causes: bacteria (often after a water-quality slide), physical damage, and age. One eye or two is the first thing to establish, because it changes the answer.' },
    { type: 'h2', text: 'How to tell which it is' },
    { type: 'ul', items: [
      '**Both eyes cloudy, fish otherwise quiet** — usually bacterial, and usually after a water problem.',
      '**One eye cloudy, no other signs** — often trauma: a scrape, a net, a fight.',
      '**Cloudy plus bulging** — fluid behind the eye; treat as pop-eye rather than a surface problem.',
      '**Cloudy in an old fish, slow onset** — age-related change; the eyelids thicken like a cataract.',
      '**Cloudy with flashing or gill flaring** — parasites on the eye or gills.',
    ] },
    { type: 'h2', text: 'What to do, by branch' },
    { type: 'ol', items: [
      '**Water.** Partial changes until ammonia and nitrite are zero' + (c.nitrate !== null ? ' and nitrate is under ' + c.nitrate + ' ppm' : '') + '. Most cloudy-eye cases are bacterial secondary to water.',
      '**Trauma.** Clean water and time; a scratched cornea heals in one to two weeks if the water stays clean.',
      '**Pop-eye.** Isolate and get a vet involved; this needs a diagnosis, not a shelf product.',
      '**Age.** Nothing to treat; do not medicate an old fish for a cataract.',
    ] },
    { type: 'h2', text: 'What it probably is not' },
    { type: 'ul', items: [
      '**A parasite you can see** — most eye cloudiness is not parasitic.',
      '**Contagious** — cloudy eye itself is not transmitted; the underlying water problem affects the tank.',
      '**Something to scrub off** — never wipe a fish\'s eye.',
    ] },
    { type: 'h2', text: 'How long until it improves' },
    { type: 'ul', items: [
      'Water-related: **1–2 weeks**.',
      'Trauma: **1–2 weeks**.',
      'Age: permanent.',
      'Pop-eye: varies; often weeks.',
    ] },
    { type: 'h2', text: 'When cloudy eyes need help' },
    { type: 'ul', items: [
      'Both eyes affected with a fish that stops eating.',
      'Cloudiness plus bulging or scales lifting.',
      'No improvement a week after the water is corrected.',
    ] },
  ]
}

function bulgingEyes(c: Ctx): SectionBlock[] {
  return [
    { type: 'h2', text: 'Why a ' + c.fish + ' has a bulging eye' },
    { type: 'p', text: 'Pop-eye is fluid or tissue swelling behind the eye. One eye usually means injury or a local infection; both eyes usually means something systemic — bacteria, fluid retention, or long-term water quality. The distinction decides whether you treat the fish or the tank.' },
    { type: 'h2', text: 'How to tell which it is' },
    { type: 'ul', items: [
      '**One eye, after a fight, a net or a jump** — trauma.',
      '**Both eyes, fish lethargic and off food** — bacterial infection, often following a water-quality slide.',
      '**Both eyes with scales lifted and body swollen** — dropsy; different prognosis entirely.',
      '**Bulging with tiny bubbles in the eye or nearby tissue** — gas supersaturation, usually after a pump or filter change.',
      '**Slow bulge in one eye of an old fish** — tumour or age-related; no treatment changes it.',
    ] },
    { type: 'h2', text: 'What to do, by branch' },
    { type: 'ol', items: [
      '**Water.** Large partial changes and a filter cleaned only in tank water. This is the first move in every branch.',
      '**Suspected bacteria.** Isolate, keep the water clean and warm, and get a vet involved — antibiotics are prescription-only in most countries.',
      '**Dropsy.** Isolate, stop feeding; survival is poor and the decision becomes quality of life.',
      '**Gas supersaturation.** Turn off the offending pump or venturi for a day and let the water settle.',
    ] },
    { type: 'h2', text: 'What it probably is not' },
    { type: 'ul', items: [
      '**A natural feature** — some species have prominent eyes, but a change is a change.',
      '**Something a dye treats** — antibacterial dyes do not penetrate the eye.',
      '**Contagious** — the underlying infection can spread; the bulge does not.',
    ] },
    { type: 'h2', text: 'How long until it improves' },
    { type: 'ul', items: [
      'Water quality: **days to a week**.',
      'Bacterial: **1–3 weeks** with correct treatment.',
      'Trauma: **1–2 weeks**.',
      'Dropsy: usually does not resolve.',
    ] },
    { type: 'h2', text: 'When a bulging eye needs help' },
    { type: 'ul', items: [
      'Both eyes, scales lifted, fish listless — vet today.',
      'Pop-eye with ulcers or fin rot — systemic infection.',
      'No improvement one week after the water is right.',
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
  'pale-color': paleColor,
  aggressive,
  'black-spots': blackSpots,
  'curled-body': curledBody,
  'fuzzy-growth': fuzzyGrowth,
  jumping,
  'cloudy-eyes': cloudyEyes,
  'bulging-eyes': bulgingEyes,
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
