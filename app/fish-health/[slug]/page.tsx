import { notFound, permanentRedirect } from 'next/navigation'
import type { Metadata } from 'next'
import {
  getFishHealthPage,
  getRelatedHealthPages,
} from '@/lib/fish-health'
import {
  HEALTH_META_OVERRIDES,
  buildSearchPhrase,
  buildSubject,
  resolveFishHealthDescription,
  resolveFishHealthHeading,
  resolveFishHealthTitle,
} from '@/lib/fish-health-meta'
import { hasPublishedGuide } from '@/lib/species'
import HealthHero        from '@/components/HealthHero'
import UrgencyBanner     from '@/components/UrgencyBanner'
import CausesGrid        from '@/components/CausesGrid'
import NumberedSteps     from '@/components/NumberedSteps'
import RelatedHealthLinks from '@/components/RelatedHealthLinks'
import CalloutBox        from '@/components/CalloutBox'
import HealthSections    from '@/components/HealthSections'
import SpeciesFacts      from '@/components/SpeciesFacts'
import MedicationSafetyBox from '@/components/MedicationSafetyBox'
import FirstAidKitBox, { showFirstAidKit } from '@/components/FirstAidKitBox'
import FormattedText     from '@/components/FormattedText'
import { playbookFor }   from '@/lib/health-playbooks'
import { speciesRiskSection } from '@/lib/species-risk'
import { getHealthRewrite, withRewrite, faqFromSections } from '@/lib/health-rewrites'
import FaqAccordion      from '@/components/FaqAccordion'
import TableOfContents   from '@/components/TableOfContents'
import { fishHealthHref, consolidatedHealthUrl, careGuideHref } from '@/lib/consolidated'
import { healthOverviewHref } from '@/lib/health-overview'
import { isNoindexHealthPage } from '@/lib/health-noindex'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fishcareai.com'

// The DB isn't reachable during the platform's Docker build step, so nothing
// is prerendered at build time — generateStaticParams returns no params on
// purpose. Without it Next 14 treats a dynamic segment as request-time SSR and
// ignores `revalidate` (the audit measured 1.3–1.7 s TTFB with every request
// hitting the DB). With it, each page renders on its first request and is then
// served from the ISR cache for an hour.
export const revalidate = 3600
export const dynamicParams = true
export function generateStaticParams(): { slug: string }[] {
  return []
}

// Each section below renders only when its content exists, so the TOC is built
// from the same conditions — a link to a section that never rendered is a dead
// anchor for both readers and crawlers.
const TOC_LABELS: Record<string, string> = {
  'species-risk':      'In This Species',
  causes:              'Common Causes',
  diagnose:            'How to Diagnose',
  fix:                 'How to Fix',
  'medication-safety': 'Medication Safety',
  prevention:          'Prevention',
  'seek-help':         'When to Seek Help',
  related:             'Related Problems',
  faq:                 'FAQ',
}

function buildTocItems(present: Record<string, boolean>) {
  return Object.entries(TOC_LABELS)
    .filter(([id]) => present[id])
    .map(([id, label]) => ({ id, label }))
}

// ── Dynamic metadata ──────────────────────────────────────────────────────────
export async function generateMetadata(
  { params }: { params: { slug: string } }
): Promise<Metadata> {
  if (consolidatedHealthUrl(params.slug)) return {}

  const page = await getFishHealthPage(params.slug)
  if (!page) return { title: 'Health Guide Not Found' }

  const { species, problem } = page
  const content = withRewrite(page.content, await getHealthRewrite(page.content.slug))
  const fishName    = species.common_name
  const probName    = problem.problem_name
  const canonical   = `${SITE_URL}/fish-health/${content.slug}`

  const subject = buildSubject(fishName, problem.slug, probName)
  const title = resolveFishHealthTitle(
    content.slug,
    content.meta_title,
    subject,
    buildSearchPhrase(fishName, problem.slug),
  )
  const description = resolveFishHealthDescription(content.slug, content.meta_description, {
    subject,
    causes: content.common_causes,
    treatmentStepCount: content.treatment_steps?.length,
  })

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    ...(isNoindexHealthPage(content.slug) && { robots: { index: false, follow: true } }),
    openGraph: {
      type: 'article',
      title,
      description,
      url: canonical,
      siteName: 'FishCare AI',
      images: [{
        url: `${SITE_URL}/assets/encyclopedia/real/${species.slug}-wikimedia-real.jpg`,
        width: 1280,
        height: 640,
        alt: subject,
      }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}

// ── Treatment schedule links ──────────────────────────────────────────────────
// White spots → ich schedule (marine species get the saltwater guide);
// fin rot / torn fins → fin rot plan (freshwater and brackish only).
function treatmentGuideFor(problemSlug: string, waterType: string | null) {
  const marine = waterType === 'saltwater'
  if (problemSlug === 'white-spots' || problemSlug === 'spots-on-fins') {
    return marine
      ? { lead: 'If the spots look like grains of salt, it is likely marine ich. Follow the', href: '/guides/saltwater-ich-treatment/', label: 'saltwater ich treatment guide', tail: ' for copper and tank-transfer timing.' }
      : { lead: 'If the spots look like grains of salt, it is likely ich. Follow the', href: '/guides/ich-treatment/', label: 'day-by-day ich treatment schedule', tail: ': what to use, how long it takes and when to stop.' }
  }
  if (!marine && (problemSlug === 'fin-rot' || problemSlug === 'torn-fins')) {
    return { lead: 'For fins that keep fraying or show a white or red edge, follow the', href: '/guides/fin-rot-treatment/', label: 'fin rot treatment plan', tail: ': water changes, when to use an antibiotic and when to stop.' }
  }
  // Generic eye / black spot guides (2026-12-04): GSC sent species-neutral queries
  // ("fish with popped out eyes", "cloudy eye fish") to random species pages.
  if (problemSlug === 'bulging-eyes') {
    return { lead: 'One bulging eye is usually an injury; both eyes point to the water or an infection. Follow the', href: '/guides/pop-eye-treatment/', label: 'pop-eye treatment guide', tail: ': what to do day by day, when an antibiotic is needed and how long the eye takes to go down.' }
  }
  if (problemSlug === 'cloudy-eyes') {
    return { lead: 'Most cloudy eyes clear once the water is fixed. Follow the', href: '/guides/cloudy-eye-treatment/', label: 'cloudy eye treatment plan', tail: ', which also shows how to tell a surface film from a cataract.' }
  }
  if (problemSlug === 'black-spots') {
    return marine
      ? { lead: 'Tiny black dots on a saltwater fish that is scratching can be black ich. The', href: '/guides/black-spot-disease/', label: 'black spot guide', tail: ' shows how to tell it from natural color and when to quarantine.' }
      : { lead: 'Black spots are often harmless fluke larvae, healing ammonia burns or natural color. The', href: '/guides/black-spot-disease/', label: 'black spot disease guide', tail: ' shows how to tell them apart and when to treat.' }
  }
  return null
}

// ── Page component ────────────────────────────────────────────────────────────
export default async function FishHealthDiagnosisPage(
  { params }: { params: { slug: string } }
) {
  const merged = consolidatedHealthUrl(params.slug)
  if (merged) permanentRedirect(merged)

  const page = await getFishHealthPage(params.slug)
  if (!page) notFound()

  const { species, problem } = page
  // A hand-written body from content/health-rewrites replaces the template.
  const content = withRewrite(page.content, await getHealthRewrite(page.content.slug))
  const canonical = `${SITE_URL}/fish-health/${content.slug}`
  const fishName  = species.common_name
  const probName  = problem.problem_name
  const subject   = buildSubject(fishName, problem.slug, probName)
  const title = resolveFishHealthTitle(
    content.slug,
    content.meta_title,
    subject,
    buildSearchPhrase(fishName, problem.slug),
  )
  const heading = resolveFishHealthHeading(content.slug, content.meta_title)
  const description = resolveFishHealthDescription(content.slug, content.meta_description, {
    subject,
    causes: content.common_causes,
    treatmentStepCount: content.treatment_steps?.length,
  })
  const overrideLead = HEALTH_META_OVERRIDES[content.slug]?.introLead
  const introText = overrideLead && content.intro && !/dojo loach/i.test(content.intro)
    ? `${overrideLead} ${content.intro}`
    : (content.intro || overrideLead || null)

  // Fetch related pages (non-blocking — empty array on failure)
  const relatedLinks = await getRelatedHealthPages(content.related_slugs ?? [])

  // The care-guide route 404s unless a published species_guides row exists.
  const hasGuide     = await hasPublishedGuide(species.id)
  const overviewHref = healthOverviewHref(species.slug)
  const treatmentGuide = treatmentGuideFor(problem.slug, species.water_type)

  // 2026-11-30: rewritten pages carry a block body; the legacy field-by-field
  // template below is skipped for those and kept for the other ~7,400 rows.
  const sections = content.sections ?? null
  const hasSections = Boolean(sections && sections.length)

  // Hand-written judgement for this symptom, rendered with the species' numbers.
  // When a playbook exists it replaces the generated treatment/prevention/seek-help
  // lists, which are the part reviewers read as filler.
  const playbook = hasSections ? null : playbookFor(problem.slug, species, fishName)

  // 2026-12-08: species-specific risk factors and numbers, built from the species
  // row. The playbook above is shared by ~250 species per symptom; this is the
  // part of the page that is true of this fish only.
  const speciesRisk = hasSections ? null : speciesRiskSection(problem.slug, probName, species, fishName)
  const faqItems = [
    ...(content.faq ?? []),
    ...(speciesRisk?.faq && !hasSections ? [speciesRisk.faq] : []),
  ]

  // Rewritten pages take their contents list from the block body; the ids match
  // the s<index> anchors HealthSections puts on each heading.
  const tocItems = hasSections && sections
    ? sections.flatMap((block, i) => (block.type === 'h2' ? [{ id: 's' + i, label: block.text }] : []))
    : buildTocItems({
        'species-risk':      Boolean(speciesRisk),
        causes:              (content.common_causes?.length ?? 0) > 0,
        diagnose:            (content.diagnosis_steps?.length ?? 0) > 0,
        fix:                 (content.treatment_steps?.length ?? 0) > 0,
        'medication-safety': true,
        prevention:          Boolean(content.prevention),
        'seek-help':         Boolean(content.when_to_seek_help),
        related:             relatedLinks.length > 0,
        faq:                 faqItems.length > 0,
      })

  // ── JSON-LD ─────────────────────────────────────────────────────────────────
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',                    item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Fish Health',             item: `${SITE_URL}/fish-health` },
      { '@type': 'ListItem', position: 3, name: fishName,                  item: `${SITE_URL}/fish-health/fish/${species.slug}` },
      { '@type': 'ListItem', position: 4, name: subject, item: canonical },
    ],
  }

  const allSteps = [
    ...(content.diagnosis_steps  ?? []).map((s) => ({ ...s, action: `[Diagnose] ${s.action}` })),
    ...(content.treatment_steps  ?? []).map((s) => ({ ...s, action: `[Treat] ${s.action}` })),
  ]

  const howToSchema = allSteps.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: `How to diagnose and treat ${subject.toLowerCase()}`,
    description,
    step: allSteps.map((s) => ({
      '@type': 'HowToStep',
      name: s.action,
      text: s.detail,
    })),
  } : null

  // Rewritten bodies carry their FAQ as a block; the schema mirrors what is shown.
  const schemaFaq = hasSections ? faqFromSections(sections) : faqItems
  const faqSchema = schemaFaq.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: schemaFaq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  } : null

  const toIso = (value: unknown): string | undefined => {
    if (!value) return undefined
    const d = value instanceof Date ? value : new Date(String(value))
    return Number.isNaN(d.getTime()) ? undefined : d.toISOString()
  }
  const publishedIso = toIso(content.created_at)
  const updatedIso   = toIso(content.updated_at) ?? publishedIso
  const updatedLabel = updatedIso
    ? new Date(updatedIso).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
      })
    : null

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    url: canonical,
    image: `${SITE_URL}/assets/encyclopedia/real/${species.slug}-wikimedia-real.jpg`,
    ...(publishedIso ? { datePublished: publishedIso } : {}),
    ...(updatedIso ? { dateModified: updatedIso } : {}),
    author: {
      '@type': 'Organization',
      name: 'FishCare AI Editorial Team',
      url: `${SITE_URL}/about/`,
    },
    publisher: {
      '@type': 'Organization',
      name: 'FishCare AI',
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/assets/fishcare-logo.svg`,
      },
    },
  }

  return (
    <>
      {/* JSON-LD */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      {howToSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      )}
      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      )}

      {/* Hero */}
      <HealthHero
        fishName={fishName}
        fishSlug={species.slug}
        scientificName={species.scientific_name}
        problemName={probName}
        subject={subject}
        heading={heading}
        urgency={problem.urgency}
        category={problem.category}
        updatedAt={updatedIso ?? null}
        sourcesHref={hasSections ? `${SITE_URL}/editorial-policy/` : '#sources'}
      />

      {/* Body */}
      <div className="con">
        <div className="sp-layout">
          {/* ── Main article ─────────────────────────────── */}
          <article className="artc" id="article">

            {/* Introduction */}
            {introText && (
              <p style={{ fontSize: '1rem', lineHeight: 1.8 }}>
                <FormattedText text={introText} />
              </p>
            )}

            {/* Urgency banner (visible only for urgent/emergency) */}
            <UrgencyBanner urgency={problem.urgency} fishName={fishName} />

            {/* Species overview — one hub per species for broad "health problems" queries */}
            {overviewHref && (
              <CalloutBox>
                {subject} is one symptom. For every common disease, its signs and treatment, see{' '}
                <a href={overviewHref}>{fishName} Health Problems: Symptoms, Diseases &amp; Treatment</a>.
              </CalloutBox>
            )}

            {/* Per-species numbers: size, lifespan, water range. Rendered for the
                legacy template only — rewritten pages carry their own baseline table. */}
            {!hasSections && <SpeciesFacts species={species} fishName={fishName} />}

            {/* What this species' traits change about the symptom */}
            {speciesRisk && (
              <div id="species-risk">
                <HealthSections blocks={speciesRisk.blocks} idPrefix="r" />
              </div>
            )}

            {/* Long-form body for rewritten pages */}
            {hasSections && sections && <HealthSections blocks={sections} />}

            {/* Common Causes */}
            {!hasSections && content.common_causes?.length > 0 && (
              <>
                <h2 id="causes">{subject}: Common Causes</h2>
                <CausesGrid causes={content.common_causes} />
              </>
            )}

            {/* How to Diagnose */}
            {!hasSections && content.diagnosis_steps?.length > 0 && (
              <>
                <h2 id="diagnose">How to Diagnose the Cause</h2>
                <p>Follow these steps in order. Stop when you identify a likely cause and move to treatment.</p>
                <NumberedSteps steps={content.diagnosis_steps} />
              </>
            )}

            {/* Plain HTML is the free-tool version; /assets/app-cta.js swaps it on iPhone. */}
            <div className="cta-box" data-app-cta="fish-health" style={{ background: 'linear-gradient(135deg, #0B2E4F, #0B6B63)', margin: '22px 0' }}>
              <h3>🧪 Test your water first</h3>
              <p>
                Ammonia, nitrite and temperature problems can cause or worsen many fish symptoms. Enter
                your readings in our free water parameter checker to see what&apos;s out of range.
              </p>
              <a className="btn" href={`${SITE_URL}/tools/water-parameter-checker/`}>
                Check My Water →
              </a>
            </div>

            {/* How to Fix */}
            {playbook && <HealthSections blocks={playbook} />}

            {!hasSections && !playbook && content.treatment_steps?.length > 0 && (
              <>
                <h2 id="fix">How to Treat {subject}</h2>
                <NumberedSteps steps={content.treatment_steps} />
              </>
            )}

            {/* Species-physiology medication, salt, copper & heat safety rules */}
            <MedicationSafetyBox species={species} problemSlug={problem.slug} />

            {/* Treatment guides on the website (ich, fin rot, pop-eye, cloudy eye, black spots) */}
            {treatmentGuide && (
              <CalloutBox>
                {treatmentGuide.lead}{' '}
                <a href={`${SITE_URL}${treatmentGuide.href}`}>{treatmentGuide.label}</a>
                {treatmentGuide.tail} Track temperature and test results each day in the free{' '}
                <a href={`${SITE_URL}/tools/aquarium-log/`}>aquarium log</a>.
              </CalloutBox>
            )}

            {/* Own product (Gumroad), pilot pages only */}
            {showFirstAidKit(params.slug, species.water_type) && <FirstAidKitBox slug={params.slug} />}

            {/* Prevention */}
            {!hasSections && !playbook && content.prevention && (
              <>
                <h2 id="prevention">How to Prevent {subject}</h2>
                <CalloutBox variant="ok">
                  {content.prevention}
                </CalloutBox>
              </>
            )}

            {/* When to seek help */}
            {!hasSections && !playbook && content.when_to_seek_help && (
              <>
                <h2 id="seek-help">When to See a Vet</h2>
                <CalloutBox variant="warn">
                  {/* 数据里约 3/4 的 when_to_seek_help 自带 "If …" 开头，
                      再加前缀会渲染成 "See a vet if: If …"，所以先看开头。 */}
                  {/^if\b/i.test(content.when_to_seek_help.trim()) ? (
                    content.when_to_seek_help
                  ) : (
                    <><strong>See a vet if:</strong> {content.when_to_seek_help}</>
                  )}
                </CalloutBox>
              </>
            )}

            {/* Internal CTAs */}
            {hasGuide && (
              <div className="cta-box">
                <h3>📖 Full Care Guide</h3>
                <p>
                  Learn everything about keeping a healthy {fishName} — tank setup, water parameters,
                  diet, tank mates, and disease prevention.
                </p>
                <a className="btn" href={careGuideHref(species.slug)}>
                  {fishName} Care Guide →
                </a>
              </div>
            )}

            {/* Related problems */}
            {relatedLinks.length > 0 && (
              <>
                <h2 id="related">Related {fishName} Problems</h2>
                <RelatedHealthLinks links={relatedLinks} />
              </>
            )}

            {/* FAQ */}
            {!hasSections && faqItems.length > 0 && (
              <>
                <h2 id="faq">Frequently Asked Questions</h2>
                <FaqAccordion items={faqItems} />
              </>
            )}

            {/* Editorial note — legacy template only. Rewritten pages carry their own
                review date, sources and disclaimer inside the block body, so this
                shared boilerplate would just repeat it. */}
            {!hasSections && (
            <div className="abox" id="sources" style={{ marginTop: 32 }}>
              <div className="aav">✓</div>
              <div>
                <strong>
                  Editorial review &amp; sources
                  {updatedLabel ? ` · Updated ${updatedLabel}` : ''}
                </strong>
                <p>
                  Reviewed by the{' '}
                  <a href={`${SITE_URL}/editorial-policy/`}>FishCare AI Editorial Team</a>{' '}
                  for species-specific husbandry accuracy ({fishName}, <em>{species.scientific_name}</em>).
                  This guide is educational and is not a substitute for veterinary diagnosis — always
                  verify water chemistry first and consult an aquatic veterinarian if symptoms persist
                  or worsen after 48 hours. Spot an error?{' '}
                  <a href={`${SITE_URL}/contact/`}>Send a correction</a>.
                </p>
                <p style={{ fontSize: '0.82rem', marginTop: 8 }}>
                  <strong>Primary references:</strong>{' '}
                  <a
                    href="https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fishes"
                    target="_blank"
                    rel="noopener"
                  >
                    Merck Veterinary Manual — Aquarium Fishes
                  </a>
                  {' · '}
                  <a
                    href="https://edis.ifas.ufl.edu/publication/FA099"
                    target="_blank"
                    rel="noopener"
                  >
                    UF/IFAS Extension — Fish Health Management
                  </a>
                  {' · '}
                  <a
                    href={`https://www.fishbase.se/search.php`}
                    target="_blank"
                    rel="noopener"
                  >
                    FishBase Species &amp; Habitat Records
                  </a>
                </p>
              </div>
            </div>
            )}

          </article>

          {/* ── Sidebar ──────────────────────────────────── */}
          <aside className="sp-sidebar">
            <div className="qf-card">
              <div className="qf-head">Fish Profile</div>
              <table className="qf-table">
                <tbody>
                  <tr><td>Species</td><td>{fishName}</td></tr>
                  <tr><td>Scientific</td><td><em>{species.scientific_name}</em></td></tr>
                  {species.water_type && (
                    <tr><td>Water</td><td style={{ textTransform: 'capitalize' }}>{species.water_type}</td></tr>
                  )}
                  {species.environment?.temp_min_c != null && (
                    <tr>
                      <td>Temp</td>
                      <td>{species.environment.temp_min_c}–{species.environment.temp_max_c}°C</td>
                    </tr>
                  )}
                  {species.environment?.ph_min != null && (
                    <tr>
                      <td>pH</td>
                      <td>{species.environment.ph_min}–{species.environment.ph_max}</td>
                    </tr>
                  )}
                  {species.difficulty_level && (
                    <tr>
                      <td>Care level</td>
                      <td style={{ textTransform: 'capitalize' }}>{species.difficulty_level}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div style={{ marginBottom: 8 }}>
              <a
                href={`/species/${species.slug}`}
                style={{
                  display: 'block',
                  textAlign: 'center',
                  padding: '10px',
                  background: 'var(--card-bg)',
                  border: '1px solid var(--bd)',
                  borderRadius: '8px',
                  fontSize: '0.84rem',
                  color: 'var(--p)',
                  fontWeight: 600,
                }}
              >
                📖 View Species Profile
              </a>
            </div>
            <div style={{ marginBottom: 8 }}>
              <a
                href={fishHealthHref(species.slug)}
                style={{
                  display: 'block',
                  textAlign: 'center',
                  padding: '10px',
                  background: 'var(--card-bg)',
                  border: '1px solid var(--bd)',
                  borderRadius: '8px',
                  fontSize: '0.84rem',
                  color: 'var(--p)',
                  fontWeight: 600,
                }}
              >
                🩺 All {fishName} Health Problems
              </a>
            </div>
            <div style={{ marginBottom: 16 }}>
              <a
                href="/fish-health"
                style={{
                  display: 'block',
                  textAlign: 'center',
                  padding: '10px',
                  background: 'var(--card-bg)',
                  border: '1px solid var(--bd)',
                  borderRadius: '8px',
                  fontSize: '0.84rem',
                  color: 'var(--p)',
                  fontWeight: 600,
                }}
              >
                🐠 Fish Health Hub
              </a>
            </div>

            <TableOfContents items={tocItems} />
          </aside>
        </div>
      </div>
    </>
  )
}
