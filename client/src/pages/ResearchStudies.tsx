import { Link, useLocation, useNavigationType, useSearchParams } from 'react-router'
import { useRef, useState } from 'react'
import Icon from '../components/Icon'
import type { Study, StudyCatalog } from '../hooks/useStudies'

type Props = {
  catalog: StudyCatalog
  view: 'recruiting' | 'library' | 'detail'
  studyId?: string
  onApply: (id: number) => void
}

function StudyLabels({ study }: { study: Study }) {
  return (
    <div className="tag-row">
      <span className={`tag ${study.status === 'Recruiting' ? 'tag-green' : ''}`}>{study.status}</span>
      <span className="tag">{study.demo ? 'Fictional study' : 'Published study'}</span>
    </div>
  )
}

function StudyCard({ study }: { study: Study }) {
  return (
    <li className="panel study-card">
      <StudyLabels study={study} />
      <p className="eyebrow">{study.study_type}</p>
      <h2><Link to={`/studies/${study.id}`}>{study.title}</Link></h2>
      <p className="muted">{study.summary}</p>
      <p className="study-topics">{study.topics.join(' · ')}</p>
      <Link className="text-link inline-link" to={`/studies/${study.id}`}>
        {study.status === 'Recruiting' ? 'View study details' : 'Read findings'}
        <span className="sr-only"> for {study.title}</span>
        <Icon name="arrow" />
      </Link>
    </li>
  )
}

function StudyDetail({ study, onApply }: { study: Study; onApply: (id: number) => void }) {
  const { state } = useLocation()
  const recruiting = study.status === 'Recruiting'
  return (
    <article className="container page-content">
      <Link className="back-link" to={recruiting ? '/recruiting' : '/studies'}>
        <Icon name="back" /> {recruiting ? 'Recruiting studies' : 'Study Library'}
      </Link>
      {(state?.studyAdded || state?.studyUpdated) && (
        <p className="notice notice-success study-notice" role="status">
          <Icon name="check" /> {state?.studyUpdated ? 'Study changes saved.' :
            recruiting ? 'Study added to Recruiting Studies.' : 'Study added to the Study Library.'}
        </p>
      )}
      <header className="page-heading detail-heading">
        <StudyLabels study={study} />
        <h1>{study.title}</h1>
        <p>{study.summary}</p>
      </header>

      {recruiting ? (
        <div className="detail-grid">
          <div className="content-stack">
            <section className="panel">
              <h2>Who can apply</h2>
              <p>{study.eligibility}</p>
            </section>
            <section className="panel">
              <h2>What participation involves</h2>
              <p>{study.visits}</p>
              {study.methods && <p>{study.methods}</p>}
              <Link className="text-link" to="/qa#screening">Read about screening and study visits</Link>
              {study.paperUrl && (
                <p><a className="text-link inline-link" href={study.paperUrl}>Visit the study website <Icon name="external" /></a></p>
              )}
            </section>
          </div>
          <aside className="content-stack">
            <section className="panel">
              <h2>Compensation</h2>
              <p>{study.compensation || 'Compensation details are unavailable.'}</p>
            </section>
            <section className="panel apply-panel">
              <h2>Apply for screening</h2>
              <p>Use fictional information for this classroom application. The study team can then record a screening decision.</p>
              <button className="button button-primary" type="button" onClick={() => onApply(study.id)}>
                Apply for screening <Icon name="arrow" />
              </button>
            </section>
          </aside>
        </div>
      ) : (
        <div className="content-stack reading-column">
          <section className="panel"><h2>Methods</h2><p>{study.methods}</p></section>
          {study.findings && <section className="panel"><h2>Key findings</h2><p>{study.findings}</p></section>}
          {study.paperUrl && (
            <a className="button button-primary fit-width" href={study.paperUrl}>
              Read the original paper <Icon name="external" />
            </a>
          )}
        </div>
      )}
    </article>
  )
}

export default function ResearchStudies({ catalog, view, studyId, onApply }: Props) {
  const location = useLocation()
  const navigationType = useNavigationType()
  const [searchParams, setSearchParams] = useSearchParams()
  const urlQuery = searchParams.get('q') ?? ''
  const [query, setQuery] = useState(urlQuery)
  const [locationKey, setLocationKey] = useState(location.key)
  const searchInput = useRef<HTMLInputElement>(null)

  // Typing replaces the URL, so the box already shows the latest text. Any other
  // navigation (a direct link, Back, Forward, or a header link) loads the term from q.
  if (location.key !== locationKey) {
    setLocationKey(location.key)
    if (navigationType !== 'REPLACE') setQuery(urlQuery)
  }

  function updateSearch(value: string) {
    setQuery(value)
    setSearchParams(params => {
      if (value) params.set('q', value)
      else params.delete('q')
      return params
    }, { replace: true })
  }

  if (view === 'detail' && catalog.status === 'ready') {
    const study = catalog.studies.find(item => String(item.id) === studyId)
    if (study) return <StudyDetail study={study} onApply={onApply} />
  }

  const recruiting = view === 'recruiting'
  const terms = (recruiting ? '' : query).toLowerCase().trim().split(/\s+/).filter(Boolean)
  const matches = catalog.status === 'ready' ? catalog.studies.filter(study => {
    const searchable = [study.title, study.summary, ...study.topics].join(' ').toLowerCase()
    return study.status === (recruiting ? 'Recruiting' : 'Completed') &&
      terms.every(term => searchable.includes(term))
  }) : []

  return (
    <section className="container page-content">
      <div className="page-heading">
        <h1>{view === 'detail' ? 'Study details' : recruiting ? 'Recruiting studies' : 'Study Library'}</h1>
        {view !== 'detail' && <p>{recruiting
          ? 'Explore studies accepting applications. See who each study is looking for, what visits involve, and what compensation is offered.'
          : 'Search completed research by title or topic, then read the methods and public findings.'}</p>}
      </div>

      {!recruiting && view !== 'detail' && (
        <div className="search-area">
          <label htmlFor="study-search" className="field-label">Search studies</label>
          <div className="search-row">
            <div className="search-field"><Icon name="search" />
              <input id="study-search" type="search" placeholder="Try diabetes" ref={searchInput}
                value={query} onChange={event => updateSearch(event.target.value)} />
            </div>
            <button className="button button-secondary" type="button" onClick={() => {
              updateSearch('')
              searchInput.current?.focus()
            }}>Clear search</button>
          </div>
        </div>
      )}

      {catalog.status === 'loading' && <p className="muted" role="status">Loading studies…</p>}
      {catalog.status === 'error' && <p className="notice notice-error" role="alert">{catalog.message}</p>}
      {catalog.status === 'ready' && (view === 'detail'
        ? <div className="panel"><h2>Study not found</h2><Link className="text-link" to="/studies">Back to the Study Library</Link></div>
        : <>
          {!recruiting && <p className="results-count" role="status">{matches.length} {matches.length === 1 ? 'study' : 'studies'} found</p>}
          {matches.length
            ? <ul className="study-grid">{matches.map(study => <StudyCard key={study.id} study={study} />)}</ul>
            : <div className="panel"><p>{recruiting ? 'There are no recruiting studies right now.' : 'No matching studies. Try another title or topic.'}</p></div>}
        </>)}
    </section>
  )
}
