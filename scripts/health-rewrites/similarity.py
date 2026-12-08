"""Pairwise similarity between pages of the same symptom across species.

  python3 scripts/health-rewrites/similarity.py SYMPTOM [SYMPTOM ...]          # from the JSON files
  python3 scripts/health-rewrites/similarity.py --live SYMPTOM [SYMPTOM ...]   # from live <main> text

Species names are replaced with one token first, so a page that only swaps the
fish name scores close to 1.0. Two scores per pair: difflib's ratio on words
and Jaccard on word 5-grams. The old template pages scored about 0.69 (difflib,
live); batches 1-5 came in at medians of 0.38-0.45 live. Aim for <= 0.45.
"""
import difflib
import html
import itertools
import json
import os
import re
import statistics
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rw import OUT, SPECIES_NAMES, page_text  # noqa: E402

NAMES = sorted({n for v in SPECIES_NAMES.values() for n in v}, key=len, reverse=True)
NAME_RE = re.compile(r'\b(' + '|'.join(re.escape(n) for n in NAMES) + r')\b', re.I)


def norm(text):
    return re.findall(r'[a-z0-9°]+|FISH', NAME_RE.sub('FISH', text.lower()))


def live_text(slug):
    r = subprocess.run(['curl', '-s', '--max-time', '40', '-A', 'Mozilla/5.0',
                        f'https://www.fishcareai.com/fish-health/{slug}'], capture_output=True, text=True)
    main = r.stdout.split('<main', 1)[-1].split('</main>', 1)[0]
    main = re.sub(r'<script.*?</script>|<style.*?</style>', ' ', main, flags=re.S)
    return html.unescape(re.sub(r'<[^>]+>', ' ', main))


def grams(ws, n=5):
    return {tuple(ws[i:i + n]) for i in range(len(ws) - n + 1)}


def main():
    live = '--live' in sys.argv
    for sym in [a for a in sys.argv[1:] if not a.startswith('--')]:
        slugs = [s for s in SPECIES_NAMES if os.path.exists(os.path.join(OUT, f'{s}-{sym}.json'))]
        texts = {}
        for s in slugs:
            slug = f'{s}-{sym}'
            texts[s] = norm(live_text(slug) if live else page_text(json.load(open(os.path.join(OUT, slug + '.json')))))
        rows = []
        for a, b in itertools.combinations(slugs, 2):
            r = difflib.SequenceMatcher(None, texts[a], texts[b], autojunk=False).ratio()
            ga, gb = grams(texts[a]), grams(texts[b])
            j = len(ga & gb) / max(1, len(ga | gb))
            rows.append((r, j, a, b))
        if not rows:
            print(f'{sym}: fewer than 2 pages')
            continue
        print(f"{sym} ({'live' if live else 'json'}): median difflib {statistics.median(r for r, *_ in rows):.2f}, "
              f"max {max(r for r, *_ in rows):.2f}; median 5-gram Jaccard {statistics.median(j for _, j, *_ in rows):.2f}")
        for r, j, a, b in sorted(rows, reverse=True)[:3]:
            print(f'   {r:.2f} / {j:.2f}  {a} vs {b}')


if __name__ == '__main__':
    main()
