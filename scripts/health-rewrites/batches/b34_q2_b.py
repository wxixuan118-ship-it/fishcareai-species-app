"""Batch 34b: ranks 273-280 of rewrite queue 2 (GSC, 28 days to 2026-12-07).

lyretail-anthias-white-spots, midas-cichlid-bulging-eyes,
severum-cichlid-hiding, upside-down-catfish-pale-color,
german-blue-ram-not-eating, julii-cory-torn-fins,
red-bellied-piranha-cloudy-eyes, yellow-tang-spots-on-fins.

Numbers follow the website's species profiles (/species/<slug>):
- Lyretail anthias: Pseudanthias squamipinnis; 24-27 C (75-81 F); pH
  8-8.3; nitrate under 20 ppm; 125 L; prefers its own kind; males have
  brighter fins. (4-5 cm, "hardy, for beginners" and Pacific-only range
  excluded, see 24a.)
- Midas cichlid (new): Amphilophus citrinellus; Central America; 24-28 C
  (75-82 F); pH 7-8; GH 5-15; nitrate under 20 ppm; dominant and
  territorial; males aggressive in the breeding season. Not used: the
  12-15 cm size (adults reach about 25-35 cm), the 75 L tank, "beginner"
  and "great addition to a community", the colour line ("golden yellow
  with a dark blue face and red belly") and "slow-moving rivers and
  streams" (it is a lake fish).
- Severum: Heros efasciatus; 24-28 C (75-82 F); pH 6-7.5; territorial
  when breeding.
- Upside-down catfish: Synodontis nigriventris; middle Congo basin; swims
  inverted; groups of 4-5; feeds at night; about 24-26 C, pH 6.0-7.5.
- German blue ram: 26-30 C (79-86 F); pH 5.5-7; nitrate under 10 ppm;
  ammonia spikes and temperature drops can be fatal.
- Julii cory: Corydoras julii; 22-26 C (72-79 F); pH 6-7; nitrate under
  20 ppm. (Colour line, "swims upside down", "does not school" and 20 L
  excluded, see 23b.)
- Red-bellied piranha: Pygocentrus nattereri; 23-27 C (73-81 F); pH 6-7;
  GH 5-15; nitrate under 20 ppm. (50-70 cm, "solitary", "community" and
  "nocturnal" lines excluded, see 30b.)
- Yellow tang (new): Zebrasoma flavescens; Hawaii and the central
  Pacific; 23-27 C (73-81 F); pH 8-8.5; nitrate under 20 ppm; herbivore
  that grazes algae and seaweed; can be nippy at feeding time. Not used:
  the 6-8 cm size and 100 L tank (it grows to about 20 cm and needs a
  long tank), "suitable for beginners", "peaceful community fish" (tangs
  fight other tangs), "dark blue stripes" (it is plain yellow with a white
  tail spine), GH, the 5-year lifespan and "used in aquaculture to breed
  other tangs".
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from rw import DISCLAIMER, FAQ, H, NOTE, OL, P, TABLE, page, refs, write_all  # noqa: E402

PARAMS = ('Aquarium water parameters', '/guides/aquarium-water-parameters/')
AMMONIA = ('How to lower ammonia in an aquarium', '/guides/how-to-lower-ammonia-in-aquarium/')
NITRATE = ('How to lower nitrates', '/guides/how-to-lower-nitrates-in-aquarium/')
SW_ICH = ('Saltwater ich treatment', '/guides/saltwater-ich-treatment/')
SW_QUARANTINE = ('Quarantining saltwater fish', '/guides/saltwater-fish-quarantine/')
POPEYE = ('Pop-eye treatment guide', '/guides/pop-eye-treatment/')
CLOUDY = ('Cloudy eye treatment guide', '/guides/cloudy-eye-treatment/')
FINROT = ('Fin rot treatment guide', '/guides/fin-rot-treatment/')
CORY = ('Corydoras care guide', '/guides/corydoras-care-guide/')
BLACKSPOT = ('Black spot disease', '/guides/black-spot-disease/')
HEATER = ('Aquarium heaters', '/guides/aquarium-heater/')

PAGES = [
    page(
        'lyretail-anthias-white-spots',
        'White Spots on Lyretail Anthias: Marine Ich in a Reef Tank',
        'Anthias catch marine ich easily, and reef tanks rule out copper. How to confirm it, move and keep feeding the fish, and leave the display empty.',
        'Lyretail anthias (Pseudanthias squamipinnis) are orange and pink reef fish that live in groups, usually one bright male with several females. They are often added to established reef tanks, and new anthias are a common route for marine ich, a parasite that shows as small white grains on the body and fins.',
        H('Confirming it is ich'),
        P('Marine ich grains are raised and white, roughly the size of salt grains, and appear on the fins and body over a day or two. Fish may scratch against rock and breathe faster. A fine, dusty coating with fast breathing points to marine velvet instead, which moves faster and needs urgent action.'),
        H('Why the reef matters'),
        P('Most reliable marine ich treatments, such as copper, cannot be used in a tank with corals, shrimp, snails and other invertebrates. The fish have to be treated somewhere else. The saltwater ich treatment guide compares the options.'),
        H('Moving a group'),
        P('Anthias live in groups, and all the fish in the display have been exposed, not only the ones with spots. Catch them all, usually at night with a light dimmed, and move them to a hospital tank with matching salinity and temperature.'),
        H('Keep feeding'),
        P('Anthias feed on plankton in the wild and need small meals several times a day. A hungry anthias loses condition fast, and weak fish fight parasites poorly. Keep feeding small frozen foods often during treatment.'),
        H('The empty display'),
        P('Marine ich needs fish to survive. Leaving the display without fish for a long period, many keepers allow ten weeks or more, lets the parasite die out. Invertebrates and corals can stay.'),
        H('Water and quarantine'),
        P('The species profile on this site gives 24–27 °C, pH 8–8.3, nitrate under 20 ppm and a 125 litre minimum. Quarantining new fish is the best protection. The saltwater quarantine guide explains how.'),
        TABLE(['Stage', 'Detail', 'Why'],
              ['Confirm', 'Raised grains, scratching', 'Rule out velvet'],
              ['Move', 'Every fish in the display', 'All are exposed'],
              ['Treat', 'In a hospital tank', 'Copper harms invertebrates'],
              ['Feed', 'Small meals, several a day', 'Anthias weaken fast'],
              ['Wait', 'Display without fish for weeks', 'Parasite dies out']),
        OL('**Check grains against a dusty coating.**',
           '**Move all the fish.**',
           '**Treat in the hospital tank.**',
           '**Feed small meals often.**',
           '**Leave the display fishless.**'),
        NOTE('warn', 'Do not dose copper in a reef tank. Treat the fish in a separate tank.'),
        H('Lyretail anthias white spots FAQ'),
        FAQ(('Can anthias get marine ich?', 'Yes, often after new arrivals.'),
            ('Can I treat ich in a reef tank?', 'Not with copper.'),
            ('Do all the fish need moving?', 'Yes.'),
            ('How often should I feed anthias?', 'Several small meals a day.'),
            ('What water do they need?', '24–27 °C, pH 8–8.3.')),
        DISCLAIMER,
        refs('lyretail-anthias', SW_ICH, SW_QUARANTINE, ('Pale lyretail anthias', '/fish-health/lyretail-anthias-pale-color')),
    ),

    page(
        'midas-cichlid-bulging-eyes',
        'Midas Cichlid With a Bulging Eye: Fights, Rocks or Water?',
        'Midas cichlids are big, dominant fish that fight, dig and rearrange rocks. How to tell an eye injury from a water problem, and how to prevent the next one.',
        'Midas cichlids (Amphilophus citrinellus) are large, heavy-bodied cichlids from Central America. They are often bred in gold, orange or white forms, and many develop a hump on the forehead. The species profile on this site describes them as dominant and territorial, with males especially aggressive when breeding. That temperament explains most bulging eyes.',
        H('One eye after a fight'),
        P('Midas cichlids fight with their mouths, locking jaws and pushing, and they ram rivals. An eye can be knocked in the process. A single swollen eye, especially with scrapes or torn fins nearby, points to a fight. Watch the tank and separate the attacker if needed.'),
        H('Rocks that move'),
        P('Large cichlids dig and push decor around. Rocks stacked loosely can fall, trapping or striking the fish. Set rocks on the tank floor, not on the sand, and keep stacks low and stable.'),
        H('A tank that is too small'),
        P('Adults grow far larger than many shop-sized juveniles suggest, often 25–35 cm. In a cramped tank, they turn sharply and hit the glass and decor more often. Plan for a big tank from the start.'),
        H('Both eyes'),
        P('When both eyes swell, look at the water. Midas cichlids eat large meals and produce a lot of waste. The profile gives 24–28 °C, pH 7–8, GH 5–15 and nitrate under 20 ppm. Large, regular water changes keep nitrate down.'),
        H('Infection'),
        P('A bulging eye that turns cloudy, or a fish that stops eating and hides, may have an infection. The pop-eye treatment guide covers hospital-tank care.'),
        H('Healing'),
        P('Injured eyes usually settle over a week or two in clean water. The swelling goes down slowly. Damage to the eye itself may leave it cloudy or blind, and the fish usually copes well.'),
        TABLE(['What you see', 'Likely cause', 'Prevention'],
              ['One eye, scrapes nearby', 'Fight', 'Separate rivals'],
              ['One eye, after digging', 'Fallen rock', 'Stable rockwork'],
              ['Repeated knocks', 'Cramped tank', 'Larger tank'],
              ['Both eyes', 'Water', 'Bigger water changes'],
              ['Eye turns cloudy', 'Infection', 'Hospital tank']),
        OL('**Look for fight damage.**',
           '**Check the rockwork.**',
           '**Measure the fish against the tank.**',
           '**Test nitrate.**',
           '**Watch for cloudiness.**'),
        NOTE('info', 'Most one-sided bulging eyes in Midas cichlids come from fights or decor. Both eyes swollen points to the water.'),
        H('Midas cichlid bulging eyes FAQ'),
        FAQ(('Why does my Midas have a bulging eye?', 'Often a fight or a knock.'),
            ('Do Midas cichlids fight?', 'Yes, they are dominant and territorial.'),
            ('Can rocks injure them?', 'Yes, if stacks are unstable.'),
            ('How big do Midas cichlids get?', 'Often 25–35 cm.'),
            ('What water do they need?', '24–28 °C, pH 7–8.')),
        DISCLAIMER,
        refs('midas-cichlid', POPEYE, NITRATE),
    ),

    page(
        'severum-cichlid-hiding',
        'Severum Hiding Behind the Filter: Shy, Bullied or Breeding?',
        'Severums are calmer than most big cichlids and often hide when young, outranked or nesting. How to work out which, and how to bring one back into view.',
        'Severums (Heros efasciatus) are round-bodied South American cichlids, calmer than many of their relatives. They usually cruise in the open and come to the front at feeding time. One that spends its days behind the filter or under wood is telling you something about where it stands in the tank.',
        H('Young fish and newcomers'),
        P('Small severums are more nervous than adults. A juvenile, or any severum moved to a new tank, may stay tucked away for a week or more. Feed near its hiding place and keep the room quiet.'),
        H('A bigger cichlid in charge'),
        P('Severums are often kept with oscars, larger cichlids or bolder fish. If another fish has claimed most of the tank, the severum may hide to stay out of trouble. Watch who controls the front of the tank and the feeding spot.'),
        H('Nowhere to retreat'),
        P('In a bare tank, a nervous severum picks the only cover there is, often behind the heater or filter. Driftwood, tall plants and floating plants give it a choice, and fish that feel they can retreat usually spend more time in the open.'),
        H('A pair with eggs'),
        P('The species profile on this site notes that severums are territorial when breeding. A pair may clean a flat stone or piece of wood, lay eggs and stay close to them, which can look like hiding. Look for eggs before worrying.'),
        H('Health and water'),
        P('The profile gives 24–28 °C and pH 6–7.5. A severum that hides and also breathes fast, refuses food or shows white spots or cloudy eyes may be ill or reacting to the water. Test it.'),
        H('Coaxing it out'),
        P('Dim the lights for a few days, feed at the same time each day and avoid sudden movements near the tank. Severums learn routines quickly.'),
        TABLE(['Clue', 'Meaning', 'What helps'],
              ['Young or newly moved', 'Settling in', 'Time, quiet room'],
              ['Another fish holds the front', 'Outranked', 'Rehome the bully'],
              ['Hides behind equipment', 'No proper cover', 'Wood and plants'],
              ['Stays near a flat stone with a partner', 'Eggs', 'Leave them'],
              ['Hiding and not eating', 'Illness or water', 'Test, watch']),
        OL('**Think about its age and arrival.**',
           '**Watch who rules the tank.**',
           '**Add wood and plants.**',
           '**Look for eggs.**',
           '**Test the water.**'),
        NOTE('info', 'Severums with plenty of cover usually spend more time in the open, not less.'),
        H('Severum hiding FAQ'),
        FAQ(('Why is my severum hiding?', 'Settling in, bullying or eggs.'),
            ('Are severums shy?', 'Young ones often are.'),
            ('Do severums hide when breeding?', 'They stay close to the eggs.'),
            ('Will cover help?', 'Yes, it usually brings them out.'),
            ('What water do severums need?', '24–28 °C, pH 6–7.5.')),
        DISCLAIMER,
        refs('severum-cichlid', PARAMS, ('Severum darting', '/fish-health/severum-cichlid-darting')),
    ),

    page(
        'upside-down-catfish-pale-color',
        'Pale Upside-Down Catfish: Lone, New or Unwell?',
        'Upside-down catfish have a dark belly and blotched back. When a faded catfish points to life alone, a bright tank, missed night feeds or the water.',
        'The upside-down catfish (Synodontis nigriventris) from the middle Congo basin spends much of its life swimming belly-up. Its colouring matches: the belly, which faces the surface, is darker than the back. A healthy fish is light brown with dark blotches. A catfish that looks faded, washed out or patchy may be stressed or unwell.',
        H('Normal colouring'),
        P('Check from several angles. A darker belly and paler back are normal. Juveniles, which swim upright for about their first two months, may look different from adults.'),
        H('Kept alone'),
        P('Upside-down catfish live in groups. A single fish is often nervous and pale. A group of four or five usually shows better colour and spends more time in view.'),
        H('A bright, open tank'),
        P('These catfish hide by day under wood and overhangs. In a bright tank with little cover, they stay stressed and pale. Wood, caves and floating plants help.'),
        H('Missing the food'),
        P('Upside-down catfish feed at night and from the surface. In a busy tank, other fish may eat everything first. A thin, pale catfish may simply be hungry. Feed after the lights go out.'),
        H('Water'),
        P('Keep it around 24–26 °C and pH 6.0–7.5. A whole group turning pale together points to the water. An adult that stays upright and listless also needs a water test.'),
        H('Illness'),
        P('A pale catfish with clamped fins, white patches or no appetite may be ill. Watch it closely, ideally after dark, when it should be out and feeding. A catfish that stays hidden and pale even at night is the one to worry about.'),
        TABLE(['Clue', 'Explanation', 'Response'],
              ['Darker belly, paler back', 'Normal', 'Nothing'],
              ['Single fish', 'Lonely', 'A group of four or five'],
              ['Bright tank, little cover', 'Stress', 'Wood, caves, floating plants'],
              ['Thin and pale', 'Underfed', 'Feed at night'],
              ['Whole group pale', 'Water', 'Test']),
        OL('**Check the normal pattern.**',
           '**Count the catfish.**',
           '**Add cover.**',
           '**Feed after lights out.**',
           '**Test the water.**'),
        NOTE('info', 'Upside-down catfish colour up in groups with plenty of cover.'),
        H('Pale upside-down catfish FAQ'),
        FAQ(('Why is my upside-down catfish pale?', 'Often stress or hunger.'),
            ('Should they be kept in groups?', 'Yes, four or five.'),
            ('When do they eat?', 'At night, often at the surface.'),
            ('Is a darker belly normal?', 'Yes.'),
            ('What water do they need?', 'About 24–26 °C, pH 6.0–7.5.')),
        DISCLAIMER,
        refs('upside-down-catfish', PARAMS, ('Upside-down catfish floating', '/fish-health/upside-down-catfish-floating')),
    ),

    page(
        'german-blue-ram-not-eating',
        'German Blue Ram Not Eating: New Arrival, Cold or Parasites?',
        'Rams are fussy, delicate feeders. Why a new or established German blue ram refuses food, and how temperature, food type and internal parasites matter.',
        'German blue rams are small, delicate South American cichlids that pick food carefully from the bottom. They are not greedy eaters at the best of times. When one stops eating altogether, act quickly: the species profile on this site warns that ammonia spikes and temperature drops can be fatal.',
        H('Fresh from the shop'),
        P('Many rams arrive weak after shipping. A new ram may refuse food for a few days. Offer small amounts of frozen brine shrimp or bloodworm, which most rams find hard to resist, and remove leftovers.'),
        H('The wrong food'),
        P('Rams feed near the bottom. Floating flakes may be ignored. Try small sinking pellets, granules and frozen foods, and drop them where the ram can find them.'),
        H('Too cool'),
        P('The profile gives 26–30 °C, warmer than most community tanks. A ram kept at 24 °C may eat little or nothing. Raise the temperature slowly.'),
        H('Water'),
        P('The profile gives pH 5.5–7 and nitrate under 10 ppm. Rams are less tolerant of nitrate than many fish. Test ammonia, nitrite and nitrate.'),
        H('Internal parasites'),
        P('A ram that eats a little and keeps losing weight, with a hollow belly or white, stringy droppings, may have internal parasites. Separate it and treat.'),
        H('Eggs'),
        P('A ram guarding eggs may eat less for a few days, as it spends its time fanning the eggs and chasing other fish away. This passes once the eggs hatch or are lost. A ram that refuses food for a week with no eggs in sight needs a closer look.'),
        TABLE(['Situation', 'Likely cause', 'What to try'],
              ['New arrival', 'Weak after shipping', 'Frozen foods, patience'],
              ['Ignores flakes', 'Wrong food', 'Sinking pellets'],
              ['Tank below 26 °C', 'Too cool', 'Raise slowly'],
              ['Nitrate above 10 ppm', 'Water', 'Water changes'],
              ['Thin, white droppings', 'Parasites', 'Separate, treat']),
        OL('**Offer frozen foods.**',
           '**Use sinking food.**',
           '**Check the temperature.**',
           '**Test nitrate.**',
           '**Watch for weight loss.**'),
        NOTE('warn', 'A ram that stops eating for more than a few days needs attention. Check temperature and water first.'),
        H('German blue ram not eating FAQ'),
        FAQ(('Why is my ram not eating?', 'Shipping stress, cold or water.'),
            ('What do rams like to eat?', 'Frozen and sinking foods.'),
            ('What temperature do rams need?', '26–30 °C.'),
            ('Can parasites stop rams eating?', 'Yes.'),
            ('What nitrate do rams need?', 'Under 10 ppm.')),
        DISCLAIMER,
        refs('german-blue-ram', HEATER, NITRATE, ('German blue ram hiding', '/fish-health/german-blue-ram-hiding')),
    ),

    page(
        'julii-cory-torn-fins',
        'Julii Cory Torn Fins: Nets, Nippers or Fin Rot?',
        'Cory spines snag in nets, slow corys attract fin nippers, and dirty substrate invites fin rot. How to find the cause of torn fins on a julii cory.',
        'Julii corys (Corydoras julii) are spotted bottom-dwelling catfish that spend their days sifting the sand in groups. Their fins are short and sturdy, so torn fins on a cory have a cause worth finding.',
        H('Snagged in a net'),
        P('Corys have sharp spines at the front of their pectoral and dorsal fins, which they can lock upright. In a net, those spines catch, and the fins can tear as the fish is freed. Use a container to move corys, guiding them in gently rather than chasing them around the tank.'),
        H('Fin nippers'),
        P('Tiger barbs, serpae tetras and other nippers may pick at corys\' fins, especially the tail. Watch the tank at feeding time, when corys are busy at the bottom.'),
        H('Sharp substrate and decor'),
        P('Corys dig with their snouts and brush against the substrate. Coarse, sharp gravel and rough decor can damage fins and barbels. Fine sand suits them best.'),
        H('Fin rot'),
        P('Corys live where waste settles. In a tank with dirty substrate, fin edges can rot. White, ragged or spreading edges point to fin rot. The fin rot guide covers treatment.'),
        H('Healing'),
        P('Fins usually regrow in clean water over a few weeks. The new growth is often clear at first and fills in with colour later. Keep the substrate clean while the fins heal, because a cory spends all day in contact with it.'),
        H('Water'),
        P('The species profile on this site gives 22–26 °C, pH 6–7 and nitrate under 20 ppm.'),
        TABLE(['Damage', 'Likely', 'Fix'],
              ['Torn after a move', 'Net', 'Use a container'],
              ['Nibbled tail', 'Fin nippers', 'Change tank mates'],
              ['Ragged fins and barbels', 'Sharp gravel', 'Fine sand'],
              ['White, spreading edges', 'Fin rot', 'Clean, treat'],
              ['Clear regrowth', 'Healing', 'Keep water clean']),
        OL('**Think about recent moves.**',
           '**Watch for nippers.**',
           '**Check the substrate.**',
           '**Look at the fin edges.**',
           '**Vacuum the substrate.**'),
        NOTE('info', 'Cory spines catch in nets. Use a container to move them.'),
        H('Julii cory torn fins FAQ'),
        FAQ(('Why are my cory\'s fins torn?', 'Nets, nippers or rough substrate.'),
            ('Do corys get caught in nets?', 'Yes, their spines snag.'),
            ('What substrate suits corys?', 'Fine sand.'),
            ('Will the fins grow back?', 'Usually, in clean water.'),
            ('What water do julii corys need?', '22–26 °C, pH 6–7.')),
        DISCLAIMER,
        refs('julii-cory', CORY, FINROT, ('Julii cory losing colour', '/fish-health/julii-cory-losing-color')),
    ),

    page(
        'red-bellied-piranha-cloudy-eyes',
        'Red-Bellied Piranha With Cloudy Eyes: Panic, Bites or Water?',
        'Piranhas panic easily and hit the glass, nip each other at feeding time and leave a lot of waste. How each causes cloudy eyes and what helps.',
        'Red-bellied piranhas (Pygocentrus nattereri) are group-living South American fish with a reputation far fiercer than their behaviour in most aquariums. In a tank, they are often nervous. Cloudy eyes in a piranha usually trace back to that nervousness, to group squabbles or to the water.',
        H('Panic and the glass'),
        P('Piranhas startle easily. A light switched on in a dark room, a sudden movement or a knock on the glass can send the group racing, and fish hit the glass and decor. A single cloudy eye after a panic points to an injury. Turn on room lights before tank lights, and keep the tank in a quiet spot.'),
        H('Bites from group mates'),
        P('Piranhas live in groups and sometimes nip each other, especially at feeding time. A bite near the eye can leave it cloudy. Feed enough, spread the food and watch for one fish being targeted.'),
        H('Waste from meaty food'),
        P('Piranhas eat fish, prawns and other meaty food, and leftovers rot quickly. Cloudy eyes in several fish point to the water. The species profile on this site gives 23–27 °C, pH 6–7, GH 5–15 and nitrate under 20 ppm. Remove leftovers and test.'),
        H('Infection'),
        P('A cloudy eye that spreads, or a fish that also stops eating, may have a bacterial infection. The cloudy eye treatment guide covers the options.'),
        H('Healing'),
        P('Injury-related cloudiness usually clears over a week or two in clean water.'),
        H('Handling'),
        P('Piranhas have sharp teeth. Use long tools and a container rather than your hands when moving or treating them.'),
        TABLE(['Pattern', 'Probable cause', 'Response'],
              ['One eye, after a panic', 'Hit the glass', 'Calmer lighting'],
              ['One eye, bite marks', 'Group mate', 'Feed more, spread food'],
              ['Several fish', 'Water', 'Remove leftovers, test'],
              ['Spreading, not eating', 'Infection', 'Treat'],
              ['Clearing slowly', 'Healing', 'Keep water clean']),
        OL('**Count the cloudy eyes.**',
           '**Look for bite marks.**',
           '**Remove leftovers.**',
           '**Test the water.**',
           '**Turn room lights on first.**'),
        NOTE('info', 'Nervous piranhas often hit the glass when startled. Calm lighting reduces eye injuries.'),
        H('Red-bellied piranha cloudy eyes FAQ'),
        FAQ(('Why does my piranha have a cloudy eye?', 'Often an injury after a panic.'),
            ('Do piranhas bite each other?', 'Sometimes, at feeding time.'),
            ('Can leftovers cause cloudy eyes?', 'Yes, through the water.'),
            ('Are piranhas nervous?', 'Yes, in most tanks.'),
            ('What water do they need?', '23–27 °C, pH 6–7.')),
        DISCLAIMER,
        refs('red-bellied-piranha', CLOUDY, AMMONIA, ('Red-bellied piranha not eating', '/fish-health/red-bellied-piranha-not-eating')),
    ),

    page(
        'yellow-tang-spots-on-fins',
        'Spots on a Yellow Tang\'s Fins: Black, White or Night Colours',
        'Tiny black dots, white grains and cauliflower growths mean different things on a yellow tang. How to tell them apart and when a pale patch is just night colour.',
        'Yellow tangs (Zebrasoma flavescens) are bright yellow herbivores from Hawaii and the central Pacific, with a small white spine near the tail. On a fish that colourful, any spot stands out. Spots on the fins can be harmless, a sign of a parasite or a growth, and the colour of the spot is the first clue.',
        H('Night colours'),
        P('At night, many tangs fade and show a paler patch along the side. A yellow tang that looks blotchy first thing in the morning usually returns to full yellow within an hour of the lights coming on. Look again later before worrying.'),
        H('Tiny black dots'),
        P('Small black dots on the fins and body of a yellow tang are often black spot disease, caused by tiny flatworms that live on the skin. Yellow tangs are among the fish most often affected. Many keepers use a short freshwater dip, matched for temperature and pH, followed by treatment in a hospital tank. The black spot disease guide covers it.'),
        H('White grains'),
        P('Raised white grains on the fins and body point to marine ich. Fish may scratch against rock and breathe faster. Treat all the fish in a separate tank. The saltwater ich treatment guide explains how.'),
        H('Cauliflower growths'),
        P('White or pinkish lumps on the fin edges that grow slowly point to lymphocystis, a virus. It is unsightly but rarely dangerous, and usually fades as water quality and diet improve.'),
        H('Diet'),
        P('The species profile on this site describes yellow tangs as herbivores that graze algae and seaweed. A tang fed mostly meaty food is in poorer condition and more prone to skin problems. Offer dried seaweed and algae-based foods daily.'),
        H('Water'),
        P('The profile gives 23–27 °C, pH 8–8.5 and nitrate under 20 ppm.'),
        TABLE(['Spot', 'Likely', 'Action'],
              ['Pale patch in the morning', 'Night colours', 'Look again later'],
              ['Tiny black dots', 'Black spot disease', 'Freshwater dip, hospital tank'],
              ['White grains, scratching', 'Marine ich', 'Treat separately'],
              ['Slow white lumps on fin edges', 'Lymphocystis', 'Improve water, diet'],
              ['Faded, thin fish', 'Poor diet', 'Seaweed daily']),
        OL('**Check the colour of the spots.**',
           '**Look again after lights-on.**',
           '**Watch for scratching.**',
           '**Feed seaweed daily.**',
           '**Test the water.**'),
        NOTE('info', 'Tiny black dots on a yellow tang are often black spot disease, which is common in this species.'),
        H('Yellow tang spots on fins FAQ'),
        FAQ(('Why does my yellow tang have black spots?', 'Often black spot disease.'),
            ('What are white grains on a tang?', 'Usually marine ich.'),
            ('Do tangs change colour at night?', 'Yes.'),
            ('What do yellow tangs eat?', 'Algae and seaweed.'),
            ('What water do they need?', '23–27 °C, pH 8–8.5.')),
        DISCLAIMER,
        refs('yellow-tang', BLACKSPOT, SW_ICH),
    ),
]

if __name__ == '__main__':
    write_all(PAGES)
