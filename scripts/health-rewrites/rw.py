"""Builders and checks for the hand-written fish-health rewrites.

Each page lives in content/health-rewrites/<slug>.json and is laid over the
database row by lib/health-rewrites.ts. A batch file (batches/*.py) builds its
pages with the helpers below and calls write_all(); every page is checked
first, and nothing is written if any page fails.

Checks (see README.md for why):
- slug format, and the slug is not one of the 301'd slugs in lib/merged-symptoms.json
- meta_title <= 60 and 120 <= meta_description <= 160 characters; above the
  limits lib/fish-health-meta.ts silently falls back to the template text
- body words (intro + blocks) >= MIN_WORDS; page chrome adds about 270 words,
  so this keeps the live <main> above the 650-word AdSense gate (the shortest
  page in batches 1-5, 437 body words, measured 694+ live)
- block shapes match the SectionBlock union in lib/health-sections.ts
"""
import json
import os
import re
import sys
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'content', 'health-rewrites')
MAX_TITLE, MIN_DESC, MAX_DESC = 60, 120, 160
MIN_WORDS = 420  # offline floor; check.py --live enforces the real 650-word gate
SLUG = re.compile(r'^[a-z0-9]+(?:-[a-z0-9]+)*$')

MERCK = {'label': 'Merck Veterinary Manual — Aquarium Fishes',
         'url': 'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish'}

# Names used for each species slug; similarity.py replaces them with one token.
SPECIES_NAMES = {
    'betta-fish': ['betta fish', 'bettas', 'betta'],
    'goldfish': ['goldfish'],
    'guppy': ['guppies', 'guppy'],
    'neon-tetra': ['neon tetras', 'neon tetra', 'neons', 'neon'],
    'angelfish': ['angelfish', 'angels'],
    'molly': ['mollies', 'molly'],
    'oscar': ['oscars', 'oscar'],
    'platy': ['platies', 'platy', 'platys'],
    'common-pleco': ['common plecos', 'common pleco', 'plecos', 'pleco'],
    'discus': ['discus fish', 'discus'],
    'koi': ['koi fish', 'koi'],
    'flowerhorn-cichlid': ['flowerhorn cichlids', 'flowerhorn cichlid', 'flowerhorns', 'flowerhorn'],
    'honey-gourami': ['honey gouramis', 'honey gourami', 'gouramis', 'gourami'],
    'bristlenose-pleco': ['bristlenose plecos', 'bristlenose pleco', 'bristlenoses', 'bristlenose', 'plecos', 'pleco'],
    'harlequin-rasbora': ['harlequin rasboras', 'harlequin rasbora', 'harlequins', 'harlequin', 'rasboras', 'rasbora'],
    'kuhli-loach': ['kuhli loaches', 'kuhli loach', 'kuhlis', 'kuhli', 'loaches', 'loach'],
    # batch 18+: single pages picked by GSC CTR
    'german-blue-ram': ['german blue rams', 'german blue ram', 'blue rams', 'blue ram', 'rams', 'ram'],
    'cherry-barb': ['cherry barbs', 'cherry barb', 'barbs', 'barb'],
    'otocinclus': ['otocinclus', 'otos', 'oto'],
    'pygmy-cory': ['pygmy corydoras', 'pygmy cories', 'pygmy corys', 'pygmy cory', 'pygmies', 'corydoras', 'cories', 'corys', 'cory'],
    'tiger-barb': ['tiger barbs', 'tiger barb', 'tigers', 'barbs', 'barb'],
    'giant-danio': ['giant danios', 'giant danio', 'danios', 'danio'],
    'clown-loach': ['clown loaches', 'clown loach', 'clowns', 'loaches', 'loach'],
    'rainbow-fish': ['rainbowfishes', 'rainbowfish', 'rainbow fish', 'rainbows'],
    'white-cloud-mountain-minnow': ['white cloud mountain minnows', 'white cloud mountain minnow', 'white clouds', 'white cloud', 'minnows', 'minnow'],
    'severum-cichlid': ['severum cichlids', 'severum cichlid', 'severums', 'severum'],
    'ember-tetra': ['ember tetras', 'ember tetra', 'embers', 'tetras', 'tetra'],
    'mandarin-dragonet': ['mandarin dragonets', 'mandarin dragonet', 'mandarins', 'mandarin', 'dragonets', 'dragonet'],
    'siamese-algae-eater': ['siamese algae eaters', 'siamese algae eater', 'saes', 'sae'],
    'glowlight-danio': ['glowlight danios', 'glowlight danio', 'glowlights', 'danios', 'danio'],
    'salt-and-pepper-cory': ['salt and pepper corydoras', 'salt and pepper cories', 'salt and pepper corys', 'salt and pepper cory', 'dwarf cories', 'corydoras', 'cories', 'corys', 'cory'],
    'blue-tang': ['blue tangs', 'blue tang', 'tangs', 'tang'],
    'chili-rasbora': ['chili rasboras', 'chili rasbora', 'chilis', 'rasboras', 'rasbora'],
    'silver-arowana': ['silver arowanas', 'silver arowana', 'arowanas', 'arowana', 'arows'],
    'cardinal-tetra': ['cardinal tetras', 'cardinal tetra', 'cardinals', 'tetras', 'tetra'],
    'peppered-cory': ['peppered corydoras', 'peppered cories', 'peppered corys', 'peppered cory', 'corydoras', 'cories', 'corys', 'cory'],
    'rummy-nose-tetra': ['rummy nose tetras', 'rummy nose tetra', 'rummy noses', 'rummynose', 'rummies', 'rummy', 'tetras', 'tetra'],
    'firefish-goby': ['firefish gobies', 'firefish goby', 'firefishes', 'firefish', 'gobies', 'goby'],
    'pictus-catfish': ['pictus catfishes', 'pictus catfish', 'pictus cats', 'pictus', 'catfishes', 'catfish'],
    'hillstream-loach': ['hillstream loaches', 'hillstream loach', 'hillstreams', 'hillstream', 'sewellia', 'loaches', 'loach'],
    'rainbow-shark': ['rainbow sharks', 'rainbow shark', 'sharks', 'shark'],
    'silver-dollar': ['silver dollars', 'silver dollar', 'dollars', 'dollar'],
    'black-skirt-tetra': ['black skirt tetras', 'black skirt tetra', 'black skirts', 'black skirt', 'skirt tetras', 'tetras', 'tetra'],
    'gardneri-killifish': ['gardneri killifish', 'gardneri killies', 'gardneri', 'killifish', 'killies', 'killie'],
    'glowlight-tetra': ['glowlight tetras', 'glowlight tetra', 'glowlights', 'glowlight', 'tetras', 'tetra'],
    'pearl-gourami': ['pearl gouramis', 'pearl gourami', 'pearls', 'gouramis', 'gourami'],
    'senegal-bichir': ['senegal bichirs', 'senegal bichir', 'bichirs', 'bichir'],
    'blood-parrot-cichlid': ['blood parrot cichlids', 'blood parrot cichlid', 'blood parrots', 'blood parrot', 'parrots', 'parrot'],
    'rope-fish': ['rope fishes', 'rope fish', 'ropefish', 'reedfish'],
    'giant-gourami': ['giant gouramis', 'giant gourami', 'gouramis', 'gourami'],
    'dwarf-gourami': ['dwarf gouramis', 'dwarf gourami', 'gouramis', 'gourami'],
    'ornate-bichir': ['ornate bichirs', 'ornate bichir', 'bichirs', 'bichir'],
    'upside-down-catfish': ['upside down catfishes', 'upside down catfish', 'upside-down catfish', 'synodontis', 'catfishes', 'catfish'],
    'panda-cory': ['panda corydoras', 'panda cories', 'panda corys', 'panda cory', 'pandas', 'panda', 'corydoras', 'cories', 'corys', 'cory'],
    'three-spot-gourami': ['three spot gouramis', 'three spot gourami', '3 spot gourami', 'gouramis', 'gourami'],
    'chinese-algae-eater': ['chinese algae eaters', 'chinese algae eater', 'caes', 'cae'],
    'black-neon-tetra': ['black neon tetras', 'black neon tetra', 'black neons', 'black neon', 'tetras', 'tetra'],
    'gertrudae-rainbowfish': ['gertrudae rainbowfishes', 'gertrudae rainbowfish', 'spotted blue eyes', 'spotted blue eye', 'blue eyes', 'blue eye', 'gertrudae', 'pseudomugil'],
    'porcupine-puffer': ['porcupine puffers', 'porcupine puffer', 'porcupinefish', 'puffers', 'puffer'],
    'sailfin-molly': ['sailfin mollies', 'sailfin molly', 'sailfins', 'sailfin', 'mollies', 'molly'],
    'peacock-bass': ['peacock basses', 'peacock bass', 'peacocks', 'cichla', 'bass'],
    'rosy-barb': ['rosy barbs', 'rosy barb', 'rosies', 'barbs', 'barb'],
    'red-eye-tetra': ['red eye tetras', 'red eye tetra', 'red-eye tetras', 'red-eye tetra', 'tetras', 'tetra'],
    'green-terror-cichlid': ['green terror cichlids', 'green terror cichlid', 'green terrors', 'green terror', 'terrors', 'terror', 'cichlids', 'cichlid'],
    'figure-eight-puffer': ['figure eight puffers', 'figure eight puffer', 'figure 8 puffers', 'figure 8 puffer', 'f8 puffers', 'f8 puffer', 'f8s', 'f8', 'puffers', 'puffer'],
    'sparkling-gourami': ['sparkling gouramis', 'sparkling gourami', 'sparklers', 'sparkler', 'gouramis', 'gourami'],
    'clown-killifish': ['clown killifishes', 'clown killifish', 'clown killies', 'clown killis', 'clown killi', 'killifish', 'killies', 'killis', 'killi'],
    'royal-gramma': ['royal grammas', 'royal gramma', 'grammas', 'gramma'],
    'purple-tang': ['purple tangs', 'purple tang', 'tangs', 'tang'],
    'peacock-cichlid': ['peacock cichlids', 'peacock cichlid', 'aulonocara', 'peacocks', 'peacock', 'cichlids', 'cichlid'],
    'head-and-tail-light-tetra': ['head and tail light tetras', 'head and tail light tetra', 'head and tail lights', 'beacon tetras', 'beacon tetra', 'tetras', 'tetra'],
    'jewel-cichlid': ['jewel cichlids', 'jewel cichlid', 'jewels', 'jewel', 'hemichromis', 'cichlids', 'cichlid'],
    'kribensis': ['kribensis', 'kribs', 'krib', 'pelvicachromis', 'cichlids', 'cichlid'],
    'clown-knifefish': ['clown knifefish', 'clown knife fish', 'clown knives', 'knifefish', 'knife fish', 'chitala'],
    'serpae-tetra': ['serpae tetras', 'serpae tetra', 'serpaes', 'serpae', 'tetras', 'tetra'],
    'emperor-angelfish': ['emperor angelfish', 'emperor angels', 'emperor angel', 'emperors', 'emperor', 'angelfish', 'angels'],
    'tailspot-blenny': ['tailspot blennies', 'tailspot blenny', 'tail spot blenny', 'blennies', 'blenny', 'ecsenius'],
    'coral-beauty': ['coral beauties', 'coral beauty', 'coral beauty angelfish', 'dwarf angelfish', 'dwarf angels', 'angelfish', 'centropyge'],
    'congo-tetra': ['congo tetras', 'congo tetra', 'congos', 'congo', 'tetras', 'tetra'],
    'julii-cory': ['julii corys', 'julii cory', 'julii corydoras', 'julii cories', 'corydoras', 'cories', 'corys', 'cory'],
    'glass-catfish': ['glass catfish', 'ghost catfish', 'glass cats', 'kryptopterus', 'catfish'],
    'yoyo-loach': ['yoyo loaches', 'yoyo loach', 'yo-yo loach', 'yoyos', 'yoyo', 'botia', 'loaches', 'loach'],
    'bala-shark': ['bala sharks', 'bala shark', 'silver sharks', 'silver shark', 'balas', 'bala', 'sharks', 'shark'],
    'banggai-cardinalfish': ['banggai cardinalfish', 'banggai cardinals', 'banggai cardinal', 'banggais', 'banggai', 'cardinalfish', 'cardinals'],
    'celestial-pearl-danio': ['celestial pearl danios', 'celestial pearl danio', 'galaxy rasboras', 'galaxy rasbora', 'cpds', 'cpd', 'danios', 'danio'],
    'featherfin-catfish': ['featherfin catfish', 'featherfin squeakers', 'featherfin squeaker', 'featherfins', 'featherfin', 'synodontis', 'squeakers', 'catfish'],
    'lyretail-anthias': ['lyretail anthias', 'lyretails', 'lyretail', 'anthias'],
    'tinfoil-barb': ['tinfoil barbs', 'tinfoil barb', 'tinfoils', 'tinfoil', 'barbs', 'barb'],
    'weather-loach': ['weather loaches', 'weather loach', 'weatherfish', 'dojo loaches', 'dojo loach', 'dojos', 'dojo', 'loaches', 'loach'],
    'denison-barb': ['denison barbs', 'denison barb', 'roseline sharks', 'roseline shark', 'red line torpedo barbs', 'denisons', 'denison', 'barbs', 'barb'],
    'endlers-livebearer': ["endler's livebearers", "endler's livebearer", 'endlers livebearers', 'endlers livebearer', "endler's", 'endlers', 'endler', 'livebearers'],
    'fairy-wrasse': ["lubbock's fairy wrasses", "lubbock's fairy wrasse", 'fairy wrasses', 'fairy wrasse', 'cirrhilabrus', 'wrasses', 'wrasse'],
    'glass-bloodfin-tetra': ['glass bloodfin tetras', 'glass bloodfin tetra', 'glass bloodfins', 'glass bloodfin', 'bloodfins', 'tetras', 'tetra'],
    'gold-barb': ['gold barbs', 'gold barb', 'golden barbs', 'golden barb', 'barbs', 'barb'],
    'lawnmower-blenny': ['lawnmower blennies', 'lawnmower blenny', 'lawnmowers', 'lawnmower', 'blennies', 'blenny'],
    'lemon-tetra': ['lemon tetras', 'lemon tetra', 'lemons', 'tetras', 'tetra'],
    'black-ghost-knifefish': ['black ghost knifefish', 'black ghost knives', 'black ghosts', 'black ghost', 'bgks', 'bgk', 'knifefish', 'ghosts'],
    'bronze-cory': ['bronze corydoras', 'bronze corys', 'bronze cory', 'bronze cories', 'corydoras', 'corys', 'cory', 'cories'],
    'columbian-tetra': ['colombian tetras', 'colombian tetra', 'columbian tetras', 'columbian tetra', 'colombians', 'tetras', 'tetra'],
    'convict-cichlid': ['convict cichlids', 'convict cichlid', 'convicts', 'convict', 'cichlids', 'cichlid'],
    'dwarf-puffer': ['dwarf puffers', 'dwarf puffer', 'pea puffers', 'pea puffer', 'puffers', 'puffer'],
    'fire-eel': ['fire eels', 'fire eel', 'spiny eels', 'spiny eel', 'eels', 'eel'],
    'sterbai-cory': ['sterbai corydoras', 'sterbai corys', 'sterbai cory', 'sterbai cories', 'sterbais', 'sterbai', 'corydoras', 'corys', 'cory', 'cories'],
    'swordtail': ['green swordtails', 'green swordtail', 'swordtails', 'swordtail', 'swords'],
    'zebra-danio': ['zebra danios', 'zebra danio', 'zebrafish', 'zebras', 'danios', 'danio'],
    'electric-yellow-cichlid': ['electric yellow cichlids', 'electric yellow cichlid', 'electric yellow labs', 'electric yellow lab', 'yellow labs', 'yellow lab', 'electric yellows', 'labidochromis', 'labs', 'cichlids', 'cichlid'],
    'fahaka-puffer': ['fahaka puffers', 'fahaka puffer', 'nile puffers', 'nile puffer', 'fahakas', 'fahaka', 'puffers', 'puffer'],
    'foxface-rabbitfish': ['foxface rabbitfishes', 'foxface rabbitfish', 'foxfaces', 'foxface', 'rabbitfishes', 'rabbitfish'],
    'jack-dempsey': ['jack dempsey cichlids', 'jack dempsey cichlid', 'jack dempseys', 'jack dempsey', 'dempseys', 'dempsey', 'cichlids', 'cichlid'],
    'reticulated-hillstream-loach': ['reticulated hillstream loaches', 'reticulated hillstream loach', 'hillstream loaches', 'hillstream loach', 'hillstreams', 'loaches', 'loach'],
    'black-phantom-tetra': ['black phantom tetras', 'black phantom tetra', 'black phantoms', 'black phantom', 'phantom tetras', 'phantoms', 'tetras', 'tetra'],
    'pacific-blue-tang': ['pacific blue tangs', 'pacific blue tang', 'regal blue tangs', 'regal blue tang', 'regal tangs', 'regal tang', 'hippo tangs', 'hippo tang', 'blue tangs', 'blue tang', 'tangs', 'tang'],
    'pacu': ['black pacus', 'black pacu', 'tambaquis', 'tambaqui', 'pacus', 'pacu'],
    'bolivian-ram': ['bolivian rams', 'bolivian ram', 'bolivian butterfly cichlids', 'bolivian butterfly cichlid', 'bolivians', 'rams', 'ram', 'cichlids', 'cichlid'],
    'tropheus-cichlid': ['tropheus cichlids', 'tropheus cichlid', 'tropheus moorii', 'moorii', 'tropheus', 'cichlids', 'cichlid'],
    'clown-pleco': ['clown plecos', 'clown pleco', 'clown plecostomus', 'panaqolus', 'plecos', 'pleco'],
    'clown-triggerfish': ['clown triggerfishes', 'clown triggerfish', 'clown triggers', 'clown trigger', 'triggerfishes', 'triggerfish', 'triggers', 'trigger'],
    'red-bellied-piranha': ['red-bellied piranhas', 'red-bellied piranha', 'red bellied piranhas', 'red bellied piranha', 'red-belly piranhas', 'red-belly piranha', 'piranhas', 'piranha'],
    'red-phantom-tetra': ['red phantom tetras', 'red phantom tetra', 'red phantoms', 'red phantom', 'phantom tetras', 'phantoms', 'tetras', 'tetra'],
    'bicolor-angelfish': ['bicolor angelfishes', 'bicolor angelfish', 'bicolor angels', 'bicolor angel', 'bicolor dwarf angels', 'bicolor dwarf angel', 'bicolors', 'bicolor', 'dwarf angels', 'dwarf angel', 'angelfish', 'angels', 'angel'],
    'betta-smaragdina': ['betta smaragdinas', 'betta smaragdina', 'smaragdinas', 'smaragdina', 'emerald bettas', 'emerald betta', 'bettas', 'betta'],
    'buenos-aires-tetra': ['buenos aires tetras', 'buenos aires tetra', 'buenos aires', 'tetras', 'tetra'],
    'frontosa-cichlid': ['frontosa cichlids', 'frontosa cichlid', 'frontosas', 'frontosa', 'fronts', 'cichlids', 'cichlid'],
    'kissing-gourami': ['kissing gouramis', 'kissing gourami', 'kissers', 'kisser', 'gouramis', 'gourami'],
    'weather-fish': ['weather fish', 'weatherfish', 'weather loaches', 'weather loach', 'dojo loaches', 'dojo loach', 'dojos', 'dojo', 'loaches', 'loach'],
    'badis': ['badis badis', 'chameleon fishes', 'chameleon fish', 'chameleons', 'badids', 'badis'],
    'orchid-dottyback': ['orchid dottybacks', 'orchid dottyback', 'orchid dottys', 'orchid dotty', 'dottybacks', 'dottyback', 'dottys', 'dotty'],
    'watchman-goby': ['yellow watchman gobies', 'yellow watchman goby', 'watchman gobies', 'watchman goby', 'watchmen', 'watchman', 'gobies', 'goby'],
    'midas-cichlid': ['midas cichlids', 'midas cichlid', 'midases', 'midas', 'cichlids', 'cichlid'],
    'pristella-tetra': ['pristella tetras', 'pristella tetra', 'x-ray tetras', 'x-ray tetra', 'pristellas', 'pristella', 'tetras', 'tetra'],
    'yellow-tang': ['yellow tangs', 'yellow tang', 'tangs', 'tang'],
    'dwarf-chain-loach': ['dwarf chain loaches', 'dwarf chain loach', 'chain loaches', 'chain loach', 'loaches', 'loach'],
    'lionfish': ['lionfishes', 'lionfish'],
    'x-ray-tetra': ['x-ray tetras', 'x-ray tetra', 'pristella tetras', 'pristella tetra', 'x-rays', 'pristellas', 'pristella', 'tetras', 'tetra'],
    'croaking-gourami': ['croaking gouramis', 'croaking gourami', 'croakers', 'gouramis', 'gourami'],
    'french-angelfish': ['french angelfish', 'french angels', 'french angel', 'angelfish', 'angels'],
    'midas-blenny': ['midas blennies', 'midas blenny', 'blennies', 'blenny'],
    'thick-lipped-gourami': ['thick-lipped gouramis', 'thick-lipped gourami', 'thick lipped gouramis', 'thick lipped gourami', 'gouramis', 'gourami'],
    'naso-tang': ['naso tangs', 'naso tang', 'orangespine unicornfish', 'unicornfish', 'nasos', 'naso', 'tangs', 'tang'],
    'powder-blue-tang': ['powder blue tangs', 'powder blue tang', 'powder blues', 'powder blue', 'tangs', 'tang'],
    'pearl-danio': ['pearl danios', 'pearl danio', 'danios', 'danio'],
    'filament-barb': ['filament barbs', 'filament barb', 'filamentosa barbs', 'barbs', 'barb'],
    'flame-angelfish': ['flame angelfish', 'flame angels', 'flame angel', 'dwarf angels', 'dwarf angel', 'angelfish', 'angels'],
    'blue-dolphin-cichlid': ['blue dolphin cichlids', 'blue dolphin cichlid', 'blue dolphins', 'blue dolphin', 'dolphins', 'cichlids', 'cichlid'],
    'keyhole-cichlid': ['keyhole cichlids', 'keyhole cichlid', 'keyholes', 'keyhole', 'cichlids', 'cichlid'],
    'phoenix-rasbora': ['phoenix rasboras', 'phoenix rasbora', 'rasboras', 'rasbora'],
    'sterbas-cory': ["sterba's corys", "sterba's cory", 'sterbai corys', 'sterbai cory', 'sterbai', 'corys', 'cory', 'corydoras'],
    'six-line-wrasse': ['six line wrasses', 'six line wrasse', 'six-line wrasses', 'six-line wrasse', 'sixline wrasses', 'sixline wrasse', 'six lines', 'six-lines', 'wrasses', 'wrasse'],
}


def H(text):
    return {'type': 'h2', 'text': text}


def P(text):
    return {'type': 'p', 'text': text}


def UL(*items):
    return {'type': 'ul', 'items': list(items)}


def OL(*items):
    return {'type': 'ol', 'items': list(items)}


def TABLE(head, *rows):
    return {'type': 'table', 'head': list(head), 'rows': [list(r) for r in rows]}


def NOTE(variant, *text):
    assert variant in ('info', 'warn', 'ok'), variant
    return {'type': 'note', 'variant': variant, 'text': list(text)}


def FAQ(*pairs):
    return {'type': 'faq', 'items': [{'q': q, 'a': a} for q, a in pairs]}


def REFS(*items):
    return {'type': 'refs', 'items': [dict(label=l, url=u) if u else dict(label=l) for l, u in items]}


DISCLAIMER = NOTE('info', 'Written and reviewed by the [FishCare AI Editorial Team](/editorial-policy/). '
                  'This page is general husbandry guidance, not a veterinary diagnosis: if a fish is getting worse '
                  'despite clean, correct water, an aquatic vet can take a skin scrape or gill sample and prescribe '
                  'treatment. Spot an error? [Send a correction](/contact/).')


def refs(species_slug, *extra):
    """Merck first, then the page-specific links, then the species profile."""
    return REFS((MERCK['label'], MERCK['url']), *extra,
                ('FishCare AI species profile and water ranges', f'/species/{species_slug}'))


def block_text(b):
    t = b['type']
    if t in ('h2', 'p'):
        return b['text']
    if t in ('ul', 'ol'):
        return ' '.join(b['items'])
    if t == 'table':
        return ' '.join(b['head']) + ' ' + ' '.join(' '.join(r) for r in b['rows'])
    if t == 'note':
        return ' '.join(b['text'])
    if t == 'faq':
        return ' '.join(i['q'] + ' ' + i['a'] for i in b['items'])
    if t == 'refs':
        return ' '.join(i['label'] for i in b['items'])
    return ''


def page_text(p):
    text = (p.get('intro') or '') + ' ' + ' '.join(block_text(b) for b in p['sections'])
    text = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', text)
    return text.replace('**', '').replace('*', '')


def words(p):
    return len(page_text(p).split())


def links(p):
    """Every link target in the page: inline markdown links and refs."""
    raw = json.dumps(p, ensure_ascii=False)
    out = re.findall(r'\]\(([^)\s]+)\)', raw)
    for b in p['sections']:
        if b['type'] == 'refs':
            out += [i['url'] for i in b['items'] if i.get('url')]
    return out


def merged_slugs():
    with open(os.path.join(ROOT, 'lib', 'merged-symptoms.json')) as f:
        data = json.load(f)
    return set(data if isinstance(data, list) else data)


def check(p, merged=None):
    errs = []
    slug = p.get('slug', '')
    if not SLUG.match(slug):
        errs.append('bad slug')
    if merged is not None and slug in merged:
        errs.append('slug is merged (301s to the species hub)')
    t, d = p.get('meta_title', ''), p.get('meta_description', '')
    if not t or len(t) > MAX_TITLE:
        errs.append(f'title {len(t)} chars (max {MAX_TITLE})')
    if not (MIN_DESC <= len(d) <= MAX_DESC):
        errs.append(f'description {len(d)} chars (want {MIN_DESC}-{MAX_DESC})')
    if re.search(r'\?\s*Causes\s*&', t):
        errs.append('title matches the legacy template pattern')
    if not p.get('intro'):
        errs.append('no intro')
    shapes = {'h2': ('text',), 'p': ('text',), 'ul': ('items',), 'ol': ('items',), 'table': ('head', 'rows'),
              'note': ('variant', 'text'), 'faq': ('items',), 'refs': ('items',)}
    for i, b in enumerate(p.get('sections') or []):
        if b.get('type') not in shapes or any(k not in b for k in shapes[b.get('type', '')]):
            errs.append(f'block {i} has a bad shape')
        if b.get('type') == 'table' and any(len(r) != len(b['head']) for r in b['rows']):
            errs.append(f'block {i}: table row width differs from head')
    if not p.get('sections'):
        errs.append('no sections')
    elif not any(b['type'] == 'faq' for b in p['sections']):
        errs.append('no faq block')
    n = words(p)
    if n < MIN_WORDS:
        errs.append(f'{n} body words (min {MIN_WORDS})')
    return errs


def page(slug, title, desc, intro, *blocks, updated=None):
    return {'slug': slug, 'updated': updated or date.today().isoformat(), 'meta_title': title,
            'meta_description': desc, 'intro': intro, 'sections': list(blocks)}


def write_all(pages):
    dry = '--dry-run' in sys.argv
    merged = merged_slugs()
    bad = 0
    for p in pages:
        errs = check(p, merged)
        status = 'FAIL ' + '; '.join(errs) if errs else 'ok'
        print(f"{p['slug']:36} t{len(p['meta_title']):>3} d{len(p['meta_description']):>4} w{words(p):>5}  {status}")
        bad += bool(errs)
    if bad:
        sys.exit(f'{bad} page(s) failed; nothing written')
    if dry:
        print('dry run: nothing written')
        return
    for p in pages:
        with open(os.path.join(OUT, p['slug'] + '.json'), 'w', encoding='utf-8') as f:
            json.dump(p, f, ensure_ascii=False, indent=1)  # same layout as batches 1-5
    print(f'wrote {len(pages)} file(s) to content/health-rewrites/')
