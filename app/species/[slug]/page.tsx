import { withArticle } from '@/lib/article'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getSpeciesBySlug, getPublishedGuide, getRelatedSpeciesByTaxonomy } from '@/lib/species'
import { faqSchemaFor, guideTocItems } from '@/lib/guide-sections'
import FaqAccordion from '@/components/FaqAccordion'
import { resolveSpeciesTitle, resolveSpeciesDescription, speciesDataFaq, SPECIES_META_OVERRIDES } from '@/lib/species-meta'
import { hasClownfishHealthGuide, mainSiteGuide } from '@/lib/main-site-guides'
import SpeciesHero from '@/components/SpeciesHero'
import QuickFactsCard from '@/components/QuickFactsCard'
import TableOfContents from '@/components/TableOfContents'
import WaterParamsTable from '@/components/WaterParamsTable'
import CalloutBox from '@/components/CalloutBox'
import ImperialTropicalsBox from '@/components/ImperialTropicalsBox'
import RelatedSpeciesLinks from '@/components/RelatedSpeciesLinks'
import SpeciesGuideSections from '@/components/guide/SpeciesGuideSections'
import { correctionFor } from '@/lib/species-corrections'
import { cleanAppearance, cleanHabitat, cleanOrigin } from '@/lib/species-fields'
import COMPAT_HUB_SLUGS from '@/lib/compat-hubs.json'
import HealthSections from '@/components/HealthSections'
import FormattedText from '@/components/FormattedText'
import { getSpeciesHealthProblems } from '@/lib/species-health'
import { speciesSections } from '@/lib/species-page-content'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fishcareai.com'

// The DB isn't reachable during the platform's Docker build step, so these
// pages must render per-request rather than being statically generated.
export const dynamic = 'force-dynamic'

interface TocItem { id: string; label: string }

/** JSONB columns are typed as strings but come back from the driver as unknown. */
const asText = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')

// ── Dynamic metadata ──────────────────────────────────────────────────────────
export async function generateMetadata(
  { params }: { params: { slug: string } }
): Promise<Metadata> {
  const species = await getSpeciesBySlug(params.slug)
  if (!species) return { title: 'Species Not Found' }

  const override    = SPECIES_META_OVERRIDES[species.slug]
  const title       = override?.title ?? resolveSpeciesTitle(species.meta_title, species.common_name, species.scientific_name, Boolean(mainSiteGuide(species.slug)))
  const description = override?.description ?? resolveSpeciesDescription(species.meta_description, species, Boolean(mainSiteGuide(species.slug)))
  const canonical   = `${SITE_URL}/species/${species.slug}`

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: {
      type: 'article',
      title,
      description,
      url: canonical,
      siteName: 'FishCare AI',
      images: [
        {
          url: `${SITE_URL}/assets/encyclopedia/real/${species.slug}-wikimedia-real.jpg`,
          width: 1280,
          height: 640,
          alt: `${species.common_name} — ${species.scientific_name}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}

// ── Page component ────────────────────────────────────────────────────────────
export default async function SpeciesEncyclopediaPage(
  { params }: { params: { slug: string } }
) {
  const species = await getSpeciesBySlug(params.slug)
  if (!species) notFound()

  const canonical   = `${SITE_URL}/species/${species.slug}`

  // The care-guide route 404s unless a published species_guides row exists,
  // so only link to it when there is one.
  const guide       = await getPublishedGuide(species.id)
  const mainGuide   = mainSiteGuide(species.slug)
  const waterText   = (species.water_type || '').toLowerCase()
  const isBrackish  = waterText.includes('brackish')
  const isMarine    = waterText.includes('salt') || waterText.includes('marine')
  const identifyHref = isMarine
    ? '/identify/saltwater-fish-identification'
    : '/identify/freshwater-fish-identification'
  const origin      = cleanOrigin(species.slug, species.origin)

  // Empty fields used to render as an empty <p> under a heading — worse than no
  // section at all. Skip the heading, the paragraph and its table-of-contents
  // entry together when there is nothing to say.
  const overviewText   = asText(species.sections?.overview)
  const habitatText    = cleanHabitat(species)
  const appearanceText = asText(cleanAppearance(species))
  const behaviorText   = asText(species.sections?.behavior_detail)
  const facts          = (Array.isArray(species.sections?.interesting_facts)
    ? species.sections.interesting_facts
    : []
  ).filter((fact): fact is string => typeof fact === 'string' && fact.trim().length > 0)
  const hasBehaviorTable =
    Boolean(species.behavior?.temperament) ||
    Boolean(species.behavior?.activity_level) ||
    typeof species.behavior?.schooling === 'boolean'
  const behaviorNotes = asText(species.behavior?.notes)
  const hasBehaviorSection = Boolean(behaviorText || hasBehaviorTable || behaviorNotes)
  // The coloration callout is appearance content too — keep the section when it is
  // the only thing we have, instead of leaving it floating under another heading.
  const colorNote = asText(species.physical?.color)
  const hasAppearanceSection = Boolean(appearanceText || colorNote)

  // Most rows ship an empty related_species array, which left a dangling heading
  // and zero internal links. Fall back to the same genus, then the same family.
  const relatedSlugs = species.related_species?.length
    ? species.related_species
    : await getRelatedSpeciesByTaxonomy(species)

  const sources = correctionFor(species.slug)?.sources ?? []

  const speciesProblems = await getSpeciesHealthProblems(species.slug)

  const tocItems = [
    overviewText && { id: 'overview', label: 'Overview' },
    { id: 'classification', label: 'Classification' },
    habitatText && { id: 'habitat', label: 'Natural Habitat' },
    hasAppearanceSection && { id: 'appearance', label: 'Appearance' },
    hasBehaviorSection && { id: 'behavior', label: 'Behavior' },
    { id: 'water', label: 'Water Requirements' },
    { id: 'keep-healthy', label: 'Keeping It Healthy' },
    ...(guide ? guideTocItems(guide) : []),
    facts.length > 0 && { id: 'facts', label: 'Interesting Facts' },
    !(guide?.faq?.length) && speciesDataFaq(species).length > 0 && { id: 'faq', label: 'FAQ' },
    relatedSlugs.length > 0 && { id: 'related', label: 'Related Species' },
  ].filter((item): item is TocItem => Boolean(item))

  // Schema.org JSON-LD
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',        item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Encyclopedia', item: `${SITE_URL}/species` },
      { '@type': 'ListItem', position: 3, name: species.common_name, item: canonical },
    ],
  }

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${species.common_name} (${species.scientific_name}) — Complete Species Profile`,
    description: SPECIES_META_OVERRIDES[species.slug]?.description ?? resolveSpeciesDescription(species.meta_description, species, Boolean(mainSiteGuide(species.slug))),
    url: canonical,
    image: `${SITE_URL}/assets/encyclopedia/real/${species.slug}-wikimedia-real.jpg`,
    datePublished: species.created_at,
    dateModified:  species.updated_at,
    author:    { '@type': 'Organization', name: 'FishCare AI Editorial Team' },
    publisher: { '@type': 'Organization', name: 'FishCare AI', url: SITE_URL },
    mainEntityOfPage: canonical,
  }

  // Profiles without a care-guide FAQ get questions answered from the species row.
  const dataFaq   = guide?.faq?.length ? [] : speciesDataFaq(species)
  const faqSchema = guide ? faqSchemaFor(guide) : null
  const dataFaqSchema = dataFaq.length ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: dataFaq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  } : null

  return (
    <>
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {(faqSchema ?? dataFaqSchema) && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema ?? dataFaqSchema) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      {/* Hero */}
      <SpeciesHero species={species} />

      {/* Body */}
      <div className="con">
        <div className="sp-layout">
          {/* ── Main content ────────────────────────────── */}
          <article className="artc" id="article">

            {/* Overview */}
            {overviewText && (
              <>
                <h2 id="overview">{species.common_name} Overview</h2>
                <p><FormattedText text={overviewText} /></p>
              </>
            )}

            {mainGuide && (
              <CalloutBox variant="ok">
                <strong>In-depth guide:</strong> our{' '}
                <a href={mainGuide.href}>{mainGuide.label}</a> covers {mainGuide.summary}.
              </CalloutBox>
            )}

            {hasClownfishHealthGuide(species.slug) && (
              <CalloutBox variant="ok">
                <strong>Sick fish?</strong> Our guide to{' '}
                <a href="/aquarium-fish-diseases/clownfish/">clownfish health problems</a> matches each
                symptom to the likely disease and its treatment.
              </CalloutBox>
            )}

            {(species.family || species.difficulty_level) && (
              <CalloutBox>
                <strong>Quick fact:</strong>{' '}
                {species.family ? (
                  <>
                    {species.scientific_name} belongs to the family <em>{species.family}</em>.
                  </>
                ) : (
                  <>{species.scientific_name}.</>
                )}
                {species.difficulty_level && (
                  <> Care level: <strong>{species.difficulty_level}</strong>.</>
                )}
              </CalloutBox>
            )}

            <ImperialTropicalsBox slug={species.slug} name={species.common_name} />

            {/* Classification */}
            <h2 id="classification">{species.common_name} Scientific Classification</h2>
            <table className="ptbl">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Classification</th>
                </tr>
              </thead>
              <tbody>
                {species.family && (
                  <tr><td>Family</td><td>{species.family}</td></tr>
                )}
                {species.genus && (
                  <tr><td>Genus</td><td><em>{species.genus}</em></td></tr>
                )}
                <tr><td>Species</td><td><em>{species.scientific_name}</em></td></tr>
                {species.water_type && (
                  <tr>
                    <td>Water type</td>
                    <td style={{ textTransform: 'capitalize' }}>{species.water_type}</td>
                  </tr>
                )}
                {origin && (
                  <tr><td>Native range</td><td>{origin}</td></tr>
                )}
              </tbody>
            </table>

            {/* Habitat */}
            {habitatText && (
              <>
                <h2 id="habitat">{species.common_name} Natural Habitat</h2>
                <p><FormattedText text={habitatText} /></p>
              </>
            )}

            {/* Appearance */}
            {hasAppearanceSection && (
              <>
                <h2 id="appearance">{species.common_name} Appearance &amp; Size</h2>
                {appearanceText && <p><FormattedText text={appearanceText} /></p>}
                {colorNote && (
                  <CalloutBox>
                    <strong>Coloration:</strong> <FormattedText text={colorNote} />
                  </CalloutBox>
                )}
              </>
            )}

            {/* Behavior */}
            {hasBehaviorSection && (
              <>
                <h2 id="behavior">{species.common_name} Behavior &amp; Temperament</h2>
                {behaviorText && <p><FormattedText text={behaviorText} /></p>}
                {hasBehaviorTable && (
                  <table className="ptbl">
                    <thead>
                      <tr>
                        <th>Trait</th>
                        <th>Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {species.behavior?.temperament && (
                        <tr><td>Temperament</td><td>{species.behavior.temperament}</td></tr>
                      )}
                      {typeof species.behavior?.schooling === 'boolean' && (
                        <tr>
                          <td>Schooling</td>
                          <td>{species.behavior.schooling ? 'Yes' : 'No'}</td>
                        </tr>
                      )}
                      {species.behavior?.activity_level && (
                        <tr>
                          <td>Activity level</td>
                          <td style={{ textTransform: 'capitalize' }}>{species.behavior.activity_level}</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
                {behaviorNotes && (
                  <CalloutBox variant="warn">
                    <strong>Important:</strong> <FormattedText text={behaviorNotes} />
                  </CalloutBox>
                )}
              </>
            )}

            {/* Water requirements */}
            <h2 id="water">{species.common_name} Water Requirements</h2>
            {species.environment && <WaterParamsTable env={species.environment} />}
            <CalloutBox variant="warn">
              <strong>Important:</strong> Always dechlorinate tap water before adding it to the tank. Chlorine and chloramines damage a fish&apos;s gills and reduce life expectancy.
            </CalloutBox>

            {/* Keeping it healthy — data-driven blocks for the 222 thin profiles */}
            <section id="keep-healthy">
              <HealthSections blocks={speciesSections(species, speciesProblems)} />
            </section>

            {/* Care guide blocks — the same row that used to power /care-guide */}
            {guide && <SpeciesGuideSections guide={guide} name={species.common_name} />}

            {/* Interesting facts */}
            {facts.length > 0 && (
              <>
                <h2 id="facts">Interesting Facts About {species.common_name}</h2>
                <ul>
                  {facts.map((fact, i) => (
                    <li key={i}><FormattedText text={fact} /></li>
                  ))}
                </ul>
              </>
            )}

            {/* FAQ from the species row — only when the care guide has none */}
            {dataFaq.length > 0 && (
              <>
                <h2 id="faq">{species.common_name} FAQ</h2>
                <FaqAccordion items={dataFaq} />
              </>
            )}

            {/* Related — heading only when there is something to show under it */}
            {relatedSlugs.length > 0 && (
              <h2 id="related">Species Related to {species.common_name}</h2>
            )}
            <RelatedSpeciesLinks
              currentSlug={species.slug}
              relatedSlugs={relatedSlugs}
              speciesName={species.common_name}
              hasGuide={false}
              mainGuide={mainGuide}
            />

            {/* Compatibility hub — only the species that actually have one.
                2026-12-01: species pages previously had no link into the 3,279
                pair pages, so the pair long tail got almost no internal equity. */}
            {(COMPAT_HUB_SLUGS as string[]).includes(species.slug) && (
              <>
                <h2 id="tank-mates">Tank Mates for {species.common_name}</h2>
                <p>
                  Which fish actually work with {withArticle(species.common_name)} — scored pairs, tank-size notes
                  and the combinations to avoid.
                </p>
                <p>
                  <a href={`/compatibility/${species.slug}/`} style={{ color: 'var(--p)', fontWeight: 600 }}>
                    Browse {species.common_name} compatibility →
                  </a>
                </p>
              </>
            )}

            {/* Next steps — health hub, tools and photo identification.
                2026-12-06: app-rendered profiles had care-guide and tank-mate
                entry points only; the static profiles also carry health,
                stocking and identify links. */}
            <section id="next-steps">
              <h2>Where to Go Next</h2>
              <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'grid', gap: 10 }}>
                {speciesProblems.length > 0 && (
                  <li>
                    <a href={`/fish-health/fish/${species.slug}`} style={{ color: 'var(--p)', fontWeight: 600 }}>
                      🩺 {species.common_name} health problems
                    </a>
                  </li>
                )}
                <li>
                  <a href="/tools/fish-tank-stocking-calculator/" style={{ color: 'var(--p)', fontWeight: 600 }}>
                    📐 Stocking calculator
                  </a>
                </li>
                {!isBrackish && (
                  <li>
                    <a href={identifyHref} style={{ color: 'var(--p)', fontWeight: 600 }}>
                      🔍 Identify a {isMarine ? 'saltwater' : 'freshwater'} fish from a photo
                    </a>
                  </li>
                )}
              </ul>
            </section>

            {/* Sources — profiles with sourced corrections */}
            {sources.length > 0 && (
              <>
                <h2 id="sources">Sources</h2>
                <ul>
                  {sources.map((source) => (
                    <li key={source.href}>
                      <a href={source.href} target="_blank" rel="noopener">{source.label}</a>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {/* Editorial note */}
            <div className="abox" style={{ marginTop: 32 }}>
              <div className="aav">✓</div>
              <div>
                <strong>Editorial review</strong>
                <p>
                  This species profile was reviewed for biological accuracy and practical aquarium care guidance.
                  For suspected illness or disease, test your water parameters first and consult an aquatic
                  veterinarian if symptoms persist.
                </p>
              </div>
            </div>

          </article>

          {/* ── Sidebar ─────────────────────────────────── */}
          <aside className="sp-sidebar">
            <QuickFactsCard species={species} />
            <TableOfContents items={tocItems} />
          </aside>
        </div>
      </div>
    </>
  )
}
