import type { SpeciesGuide } from '@/types/species'
import CalloutBox from '@/components/CalloutBox'
import FaqAccordion from '@/components/FaqAccordion'
import {
  hasBreeding,
  hasDiseases,
  hasFaq,
  hasFeeding,
  hasMaintenance,
  hasMistakes,
  hasTankMates,
  hasTankSetup,
} from '@/lib/guide-sections'

interface Props {
  guide: SpeciesGuide
  /** Common name, used as the heading prefix ("Tiger Barb Tank Setup"). */
  name: string
}

const gal = (litres: number, stored?: number) => stored ?? Math.round(litres * 0.264)

/**
 * The care-guide blocks, rendered inside the species profile. One implementation
 * for tank setup, feeding, tank mates, disease, breeding, maintenance, common
 * mistakes and FAQ — /species/<slug>/care-guide redirects here, so this is the
 * only place the content is rendered.
 */
export default function SpeciesGuideSections({ guide, name }: Props) {
  const setup = guide.tank_setup
  const feeding = guide.feeding_guide
  const mates = guide.tank_mates
  const breeding = guide.breeding

  return (
    <>
      {hasTankSetup(guide) && (
        <>
          <h2 id="tank-setup">{name} Tank Setup</h2>
          <table className="ptbl">
            <thead>
              <tr><th>Element</th><th>Recommendation</th></tr>
            </thead>
            <tbody>
              {setup.min_size_liters != null && (
                <tr>
                  <td>Minimum tank size</td>
                  <td>{setup.min_size_liters}L ({gal(setup.min_size_liters, setup.min_size_gallons)} gal)</td>
                </tr>
              )}
              {setup.filtration && <tr><td>Filtration</td><td>{setup.filtration}</td></tr>}
              {setup.substrate && <tr><td>Substrate</td><td>{setup.substrate}</td></tr>}
              {setup.plants && <tr><td>Plants</td><td>{setup.plants}</td></tr>}
              {setup.decor && <tr><td>Décor</td><td>{setup.decor}</td></tr>}
              {setup.lighting && <tr><td>Lighting</td><td>{setup.lighting}</td></tr>}
              {setup.lid && <tr><td>Lid</td><td>{setup.lid}</td></tr>}
            </tbody>
          </table>
        </>
      )}

      {hasFeeding(guide) && (
        <>
          <h2 id="feeding">What to Feed {name}</h2>
          <table className="ptbl">
            <thead>
              <tr><th>Topic</th><th>Details</th></tr>
            </thead>
            <tbody>
              {feeding.diet_type && <tr><td>Diet type</td><td>{feeding.diet_type}</td></tr>}
              {feeding.frequency && <tr><td>Frequency</td><td>{feeding.frequency}</td></tr>}
              {feeding.portion && <tr><td>Portion size</td><td>{feeding.portion}</td></tr>}
              {feeding.staple && <tr><td>Staple food</td><td>{feeding.staple}</td></tr>}
              {feeding.treats?.length > 0 && <tr><td>Treats</td><td>{feeding.treats.join(', ')}</td></tr>}
            </tbody>
          </table>
          {feeding.avoid?.length > 0 && (
            <CalloutBox variant="warn">
              <strong>Avoid:</strong> {feeding.avoid.join('. ')}
            </CalloutBox>
          )}
          {feeding.fasting && (
            <CalloutBox variant="ok">
              <strong>Tip:</strong> {feeding.fasting}
            </CalloutBox>
          )}
        </>
      )}

      {hasTankMates(guide) && (
        <>
          <h2 id="tank-mates">{name} Tank Mates</h2>
          {mates.notes && <p>{mates.notes}</p>}
          <div className="mates-grid">
            {mates.compatible?.length > 0 && (
              <div className="mates-card good">
                <h4>✅ Compatible</h4>
                <ul>
                  {mates.compatible.map((mate, i) => <li key={i}>{mate}</li>)}
                </ul>
              </div>
            )}
            {mates.incompatible?.length > 0 && (
              <div className="mates-card bad">
                <h4>❌ Incompatible</h4>
                <ul>
                  {mates.incompatible.map((mate, i) => <li key={i}>{mate}</li>)}
                </ul>
              </div>
            )}
          </div>
          {mates.min_tank_for_community != null && (
            <CalloutBox>
              <strong>Community tank:</strong> For a community setup, use at least{' '}
              {mates.min_tank_for_community}L ({Math.round(mates.min_tank_for_community * 0.264)} gal)
              with dense planting.
            </CalloutBox>
          )}
        </>
      )}

      {hasDiseases(guide) && (
        <>
          <h2 id="diseases">Common {name} Diseases</h2>
          <CalloutBox variant="ok">
            <strong>Rule of thumb:</strong> Most fish illnesses begin with poor water quality.
            Before reaching for medication, test your water — ammonia and nitrite problems are
            almost always the root cause.
          </CalloutBox>
          {guide.common_diseases.map((disease, i) => (
            <div key={i} className="disease-card">
              <h4>{disease.name}</h4>
              <div className="disease-row">
                <span className="disease-label">Symptoms</span>
                <span className="disease-value">{disease.symptoms}</span>
              </div>
              <div className="disease-row">
                <span className="disease-label">Cause</span>
                <span className="disease-value">{disease.cause}</span>
              </div>
              <div className="disease-row">
                <span className="disease-label">Treatment</span>
                <span className="disease-value">{disease.treatment}</span>
              </div>
            </div>
          ))}
        </>
      )}

      {hasBreeding(guide) && (
        <>
          <h2 id="breeding">Breeding {name}</h2>
          {breeding.difficulty && (
            <p><strong>Difficulty:</strong> {breeding.difficulty}</p>
          )}
          {breeding.process && <p>{breeding.process}</p>}
          {breeding.separation && (
            <CalloutBox variant="warn">
              <strong>Important:</strong> {breeding.separation}
            </CalloutBox>
          )}
          {breeding.egg_care && <p>{breeding.egg_care}</p>}
          {breeding.fry_care && <p>{breeding.fry_care}</p>}
          {breeding.setup && (
            <CalloutBox>
              <strong>Breeding setup:</strong> {breeding.setup}
            </CalloutBox>
          )}
        </>
      )}

      {hasMaintenance(guide) && (
        <>
          <h2 id="maintenance">{name} Maintenance Schedule</h2>
          <div className="maint-block">{guide.maintenance_schedule}</div>
        </>
      )}

      {hasMistakes(guide) && (
        <>
          <h2 id="mistakes">Common {name} Keeping Mistakes</h2>
          <div>
            {guide.common_mistakes.map((mistake, i) => (
              <div key={i} className="mistake-item">
                <span className="mistake-icon">✕</span>
                <span>{mistake}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {hasFaq(guide) && (
        <>
          <h2 id="faq">{name} FAQ</h2>
          <FaqAccordion items={guide.faq} />
        </>
      )}
    </>
  )
}
