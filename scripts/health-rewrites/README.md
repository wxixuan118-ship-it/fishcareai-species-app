# Fish-health rewrites

Hand-written bodies for `/fish-health/<slug>` pages. Each page is one file in
`content/health-rewrites/<slug>.json`; `lib/health-rewrites.ts` lays it over the
database row (body, intro, title, description, updated date).

## Writing a batch

1. Pick slugs. Skip any slug in `lib/merged-symptoms.json` (the middleware
   301s them to the species hub), any of the `location = /fish-health/...`
   static pages in the website repo's `nginx.conf` (nginx serves those, not
   this app), and any URL that already 301s.
2. Write `batches/<name>.py` with the builders in `rw.py` (`H`, `P`, `UL`,
   `OL`, `TABLE`, `NOTE`, `FAQ`, `refs`, `DISCLAIMER`, `page`). Give every
   species its own table rows and lists: shared tables push similarity up.
3. `python3 scripts/health-rewrites/batches/<name>.py --dry-run`, then without
   `--dry-run` to write the files. A failing page stops the whole batch.
4. `python3 scripts/health-rewrites/check.py --links <slugs>`: every link
   must return 200 on www.
5. `python3 scripts/health-rewrites/similarity.py <symptom> ...`: same-symptom
   pages across species. JSON medians for batches 1-7 are about 0.22-0.33.
6. Commit and push to main. After the deploy (1.5-3 min), run
   `check.py --live <slugs>` and `similarity.py --live <symptom>` (target
   median <= 0.45). If nothing changed after 5 minutes, another build was
   probably running: push an empty commit to redeploy.

## Limits

- `meta_title` <= 60 and `meta_description` 120-160 characters. Above the
  limits `lib/fish-health-meta.ts` silently falls back to the template title
  ("...? Causes & Fast Fixes") and description.
- Live `<main>` >= 650 words (AdSense gate). Page chrome adds about 270 words,
  so `rw.py` requires 420+ body words offline.

## Batches

| Batch | Pages | Symptoms |
|---|---|---|
| 1-5 | 118 | white spots, fin rot, not eating, bloated, gasping, lethargic, cloudy eyes, bulging eyes, fuzzy growth, red streaks, rubbing, torn fins, losing color, clamped fins, sunken belly, missing scales, aggressive, floating, sinking, black spots, rapid breathing |
| 6 | 22 | mucus coating, spots on fins, pale color, darting |
| 7 | 17 | curled body, swimming sideways, coughing, hiding, sinking (guppy, molly), jumping (neon tetra) |
| 8 | 24 | oscar: every live template symptom (aggressive, bulging eyes, bloated, cloudy eyes, fuzzy growth, fin rot and 18 more) |
| 9 | 27 | platy: every live template symptom |
| 10 | 23 | common pleco: every live template symptom (hiding, losing color, not eating and torn fins are nginx static) |
| 11 | 28 | discus: every live template symptom |
| 12 | 26 | koi: every live template symptom (not eating is nginx static) |
| 13 | 22 | flowerhorn cichlid: every live template symptom (aggressive, cloudy eyes and losing color are nginx static) |
| 14 | 26 | honey gourami: every live template symptom (bloated and hiding are nginx static) |
| 15 | 21 | bristlenose pleco: every live template symptom (bloated, not eating, pale color and torn fins are nginx static) |
| 16 | 29 | harlequin rasbora: every live template symptom (clamped fins is merged) |
| 17 | 27 | kuhli loach: every live template symptom (coughing, hiding and sinking are merged) |
| 18 | 24 | top of the remaining template pages by GSC CTR (28 days to 2026-12-07, at least 100 impressions and 2 clicks, phantom "health problems" queries removed): 21 species, sources b18_ctr_a/b/c |
| 19 | 24 | ranks 25-48 of the same CTR queue: 20 species (13 new), sources b19_ctr_a/b/c |
| 20 | 24 | ranks 49-72 of the same CTR queue: 22 species (11 new), sources b20_ctr_a/b/c |
| 21 | 24 | ranks 73-96 of the same CTR queue: 20 species (9 new), sources b21_ctr_a/b/c |
| 22 | 12 | ranks 97-108, the end of the CTR queue: 12 species (2 new), sources b22_ctr_a/b |
| 23 | 24 | queue 2 (reports/fish-health-rewrite-queue-2-2026-12-09.csv) ranks 1-24: 21 species (11 new), sources b23_q2_a/b/c |
| 24 | 24 | queue 2 ranks 25-48: 22 species (7 new), sources b24_q2_a/b/c |
| 25 | 24 | queue 2 ranks 49-72: 22 species (7 new), sources b25_q2_a/b/c |
| 26 | 24 | queue 2 ranks 73-96: 22 species (9 new), sources b26_q2_a/b/c |
| 27 | 24 | queue 2 ranks 97-120: 23 species (5 new), sources b27_q2_a/b/c |
| 28 | 24 | queue 2 ranks 121-144: 22 species (4 new), sources b28_q2_a/b/c |
| 29 | 24 | queue 2 ranks 145-168: 21 species (2 new), sources b29_q2_a/b/c |
| 30 | 24 | queue 2 ranks 169-192: 20 species (4 new), sources b30_q2_a/b/c |
| 31 | 24 | queue 2 ranks 193-216: 18 species (1 new), sources b31_q2_a/b/c |
| 32 | 24 | queue 2 ranks 217-240: 19 species (5 new), sources b32_q2_a/b/c |
| 33 | 24 | queue 2 ranks 241-264: 21 species (3 new), sources b33_q2_a/b/c |
| 34 | 24 | queue 2 ranks 265-288: 21 species (3 new), sources b34_q2_a/b/c |
| 35 | 24 | queue 2 ranks 289-312: 22 species (3 new), sources b35_q2_a/b/c |
| 36 | 24 | queue 2 ranks 313-336: 24 species (4 new), sources b36_q2_a/b/c |
| 37 | 24 | queue 2 ranks 337-360: 21 species (2 new), sources b37_q2_a/b/c |
| 38 | 24 | queue 2 ranks 361-384: 23 species (3 new), sources b38_q2_a/b/c |
| 39 | 24 | queue 2 ranks 385-408: 23 species (4 new), sources b39_q2_a/b/c |

Batch 7 finished the six core species (betta fish, goldfish, guppy, neon
tetra, angelfish, molly): every remaining symptom slug for them is now
rewritten, merged (301) or an nginx static page.

From batch 8 on, batches follow Google Search Console impressions (28 days),
not species popularity. Subtract the "<species> health problems" queries
first: they show impressions on hub and template pages but never get a click
(on 2026-12-09 they inflated oscar's template pages from about 5.7k to 16k).
Add each new species to `SPECIES_NAMES` in `rw.py` so `similarity.py`
normalises its name.

Batches 1-5 were generated by scripts that were lost; their JSON files are the
source of truth. Batch 6 onward keeps its source in `batches/`.
