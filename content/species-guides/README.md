# Species guide content

One JSON file per species, keyed by slug. Each file maps 1:1 onto a `species_guides` row and is rendered **inside the species profile** (`/species/<slug>`) — `/species/<slug>/care-guide` 308s there, so a species has exactly one URL carrying this text.

## Add a guide

```bash
node scripts/new-guide.mjs panda-cory     # or: npm run guides:new panda-cory
# fill every TODO in content/species-guides/panda-cory.json
npm run guides:validate                   # fails while any TODO or short block remains
npm run guides:import -- --dry-run        # add DATABASE_URL (or SUPABASE_* below)
npm run guides:import
```

`import` refuses to write a file that fails validation, and rolls the whole batch back if any slug has no `species` row.

It picks a transport from the environment:

| Variables | Path |
|---|---|
| `DATABASE_URL` | direct Postgres (session pooler, port 5432) |
| `SUPABASE_URL` + `SUPABASE_SECRET_KEY` | PostgREST upsert with a secret key |

**Check which database you are pointed at before trusting the result.** The
Supabase project the page manager uses (`vpmklwgewhlmrdgvjsvk`) holds a copy of
the species table from 2026-08-05, not the rows the live app reads — writing a
guide there returns success and changes nothing on the site. Confirm with a
column the profile renders (`dateModified` in the Article JSON-LD comes from
`species.updated_at`) rather than trusting the HTTP 200.

## What the validator enforces

Minimums are word counts, not character counts, and they are set well above "one sentence" — a profile that ships 40-word blocks is exactly the thin content this replaced.

| Block | Requirement |
|---|---|
| `meta_title` / `meta_description` | present, ≤65 / ≤160 characters |
| `tank_setup` | litres + gallons, substrate 8w, plants 10w, décor 10w, filtration 10w, lighting 5w, lid 5w |
| `feeding_guide` | diet 3w, frequency 3w, portion 10w, staple 15w, 3+ treats, 2+ avoid, fasting 8w |
| `tank_mates` | 4+ compatible, 3+ incompatible, notes 40w, community tank size |
| `common_diseases` | 3+ entries; symptoms 10w, cause 10w, treatment 25w each |
| `breeding` | process 40w, separation 10w, egg care 15w, fry care 20w, setup 15w |
| `maintenance_schedule` | 40w |
| `common_mistakes` | 4+ items, 6w each |
| `faq` | 5+ questions, answer 40w each (feeds the FAQPage JSON-LD) |
| total | 800+ words |

Placeholders (`TODO`, `TBD`, `lorem ipsum`, `???`) fail anywhere in the file.

## What is rendered

Tank setup → feeding → tank mates → diseases → breeding → maintenance → common mistakes → FAQ, each with an `id` that the page's contents list links to. A block with no data is skipped entirely, along with its contents entry and heading — see `lib/guide-sections.ts`.

The FAQ answers are server-rendered inside `<details>`, so they are in the HTML rather than only in the accordion state.
