import { Link } from 'react-router'
import Icon from '../components/Icon'
import type { StudyCatalog } from '../hooks/useStudies'

export default function Home({ catalog }: { catalog: StudyCatalog }) {
  const recruiting = catalog.status === 'ready' ? catalog.studies.filter(study => study.status === 'Recruiting') : []
  const completed = catalog.status === 'ready' ? catalog.studies.filter(study => study.status === 'Completed') : []
  const featured = recruiting[0]

  return (
    <>
      <section className="home-hero">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-copy">
              <p className="eyebrow"><Icon name="pin" size={17} /> Sarajevo, Bosnia and Herzegovina</p>
              <h1>Connecting local volunteers with health research.</h1>
              <p className="hero-description">
                Explore recruiting studies, learn what a visit to the biobank would involve,
                and read public findings from completed research.
              </p>
              <div className="button-row hero-actions">
                <Link className="button button-primary" to="/recruiting">Be a volunteer <Icon name="arrow" /></Link>
                <Link className="button button-secondary" to="/studies">Explore study library</Link>
                <Link className="text-link" to="/qa">How participation works</Link>
              </div>
            </div>
            <figure className="hero-image">
              <img src="/images/sarajevo-research.webp" alt="Illustration of a research building overlooking Sarajevo" width="1240" height="930" fetchPriority="high" />
              <figcaption>
                <span>Community Biobank</span>
                <small>Illustrative study site in Sarajevo</small>
              </figcaption>
            </figure>
          </div>

          <dl className="hero-facts">
            <div><dt>Study site</dt><dd>Sarajevo, BiH</dd><dd>In-person screening and study visits</dd></div>
            <div><dt>Volunteer opportunities</dt>
              <dd>{catalog.status === 'ready' ? `${recruiting.length} recruiting ${recruiting.length === 1 ? 'study' : 'studies'}` : 'Recruiting studies'}</dd>
              <dd>Fictional classroom studies</dd>
            </div>
            <div><dt>Public archive</dt>
              <dd>{catalog.status === 'ready' ? `${completed.length} completed ${completed.length === 1 ? 'study' : 'studies'}` : 'Completed studies'}</dd>
              <dd>Methods and public findings</dd>
            </div>
            <div><dt>Public access</dt><dd>Browse without signing in</dd><dd>Log in to apply or review</dd></div>
          </dl>
        </div>
      </section>

      <section className="pathways-section">
        <div className="container">
          <h2>Take part or explore the findings</h2>
          <div className="pathways-grid">
            <article className="pathway-card">
              <img src="/images/volunteer-consultation.webp" alt="A study coordinator talking with a volunteer at a clinic" width="1200" height="800" loading="lazy" />
              <div className="pathway-copy">
                <p className="eyebrow"><Icon name="users" /> For patients and volunteers</p>
                <h3>Find a recruiting study and apply for screening</h3>
                <p>See who can apply, what a study visit involves, and whether the study covers time or travel costs.</p>
                <div className="pathway-actions">
                  {featured && <p><span>Featured fictional study</span><strong>{featured.title}</strong></p>}
                  <div className="button-row">
                    <Link className="button button-navy" to={featured ? `/studies/${featured.id}` : '/recruiting'}>
                      {featured ? 'View study details' : 'Browse recruiting studies'} <Icon name="arrow" />
                    </Link>
                    <Link className="text-link" to="/applications">My Applications</Link>
                  </div>
                </div>
              </div>
            </article>

            <article className="pathway-card">
              <img src="/images/research-laboratory.webp" alt="A researcher organizing sample tubes in a laboratory" width="1200" height="800" loading="lazy" />
              <div className="pathway-copy">
                <p className="eyebrow"><Icon name="book" /> For outside researchers</p>
                <h3>Search completed studies and read their findings</h3>
                <p>Search by title or topic to find methods, summaries of results, and links to original papers when available.</p>
                <div className="pathway-actions">
                  <p><span>Public Study Library</span><strong>Published studies and labeled fictional examples</strong></p>
                  <Link className="button button-primary" to="/studies">Search public library <Icon name="arrow" /></Link>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
    </>
  )
}
