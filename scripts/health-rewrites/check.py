"""Check rewrite files, optionally against production.

  python3 scripts/health-rewrites/check.py                 # every file, offline checks
  python3 scripts/health-rewrites/check.py SLUG ...        # only these
  python3 scripts/health-rewrites/check.py --links SLUG    # + every link returns 200 on www
  python3 scripts/health-rewrites/check.py --live SLUG     # + live title/description match, <main> >= 650 words

Live checks fetch https://www.fishcareai.com with curl (no redirects followed).
A page shadowed by an nginx static page (location = /fish-health/<slug>) shows
up here as a title mismatch.
"""
import concurrent.futures as cf
import glob
import html
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rw import OUT, check, links, merged_slugs, words  # noqa: E402

SITE = 'https://www.fishcareai.com'
MIN_LIVE_WORDS = 650


def fetch(url):
    for _ in range(3):
        r = subprocess.run(['curl', '-s', '--max-time', '40', '-A', 'Mozilla/5.0', '-w', '\n%{http_code}', url],
                           capture_output=True, text=True)
        body, _, code = r.stdout.rpartition('\n')
        if code != '000':
            return code, body
    return '000', ''


def link_status(url):
    full = url if url.startswith('http') else SITE + url
    return url, fetch(full)[0]


def live_report(p):
    code, body = fetch(f"{SITE}/fish-health/{p['slug']}")
    if code != '200':
        return [f'live page returned {code}']
    errs = []
    t = re.search(r'<title>(.*?)</title>', body, re.S)
    d = re.search(r'<meta name="description" content="(.*?)"', body)
    if not t or html.unescape(t.group(1)).strip() != p['meta_title']:
        errs.append('live title differs: ' + (html.unescape(t.group(1)) if t else 'none'))
    if not d or html.unescape(d.group(1)).strip() != p['meta_description']:
        errs.append('live description differs')
    main = body.split('<main', 1)[-1].split('</main>', 1)[0]
    main = re.sub(r'<script.*?</script>|<style.*?</style>', ' ', main, flags=re.S)
    n = len(html.unescape(re.sub(r'<[^>]+>', ' ', main)).split())
    if n < MIN_LIVE_WORDS:
        errs.append(f'live <main> has {n} words')
    return errs


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    files = [os.path.join(OUT, s + '.json') for s in args] or sorted(glob.glob(os.path.join(OUT, '*.json')))
    pages = [json.load(open(f, encoding='utf-8')) for f in files]
    merged = merged_slugs()
    failed = 0
    for p in pages:
        errs = check(p, merged)
        if errs:
            failed += 1
            print(f"{p['slug']}: " + '; '.join(errs))
    print(f'{len(pages)} file(s), {failed} failed offline checks')

    if '--links' in sys.argv:
        urls = sorted({u for p in pages for u in links(p)})
        with cf.ThreadPoolExecutor(8) as ex:
            bad = [(u, c) for u, c in ex.map(link_status, urls) if c != '200']
        for u, c in bad:
            print(f'  link {c}: {u}')
        print(f'{len(urls)} distinct link(s), {len(bad)} not 200')
        failed += bool(bad)

    if '--live' in sys.argv:
        with cf.ThreadPoolExecutor(6) as ex:
            reports = list(ex.map(live_report, pages))
        live_bad = 0
        for p, errs in zip(pages, reports):
            if errs:
                live_bad += 1
                print(f"  live {p['slug']}: " + '; '.join(errs))
        print(f'{len(pages) - live_bad}/{len(pages)} live page(s) match')
        failed += bool(live_bad)

    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
