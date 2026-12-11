import { Link, useNavigate } from 'react-router'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { api, errorMessage } from '../api'
import Icon from '../components/Icon'
import type { Application, ApplicationList } from '../hooks/useApplications'
import type { Study } from '../hooks/useStudies'

const conditions = ['Type 2 diabetes', 'Another condition', 'No diagnosis']

export default function ApplicationForm({ study, list }: { study: Study; list: ApplicationList }) {
  const alreadyApplied = list.applications.some(application =>
    application.studyId === study.id && (application.status === 'submitted' || application.status === 'invited'))

  if (list.checkingVisit || list.loadError || alreadyApplied) {
    return (
      <section className="container page-content narrow">
        <Link className="back-link" to={`/studies/${study.id}`}><Icon name="back" /> Study details</Link>
        <header className="page-heading"><h1>Apply for screening</h1><p>{study.title}</p></header>
        <div className="panel empty-state">
          {list.checkingVisit ? <p className="muted" role="status">Checking for an existing application…</p> : list.loadError ? (
            <>
              <p className="notice notice-error" role="alert">{list.loadError}</p>
              <button className="button button-secondary" type="button" onClick={list.refresh}>Try again</button>
            </>
          ) : (
            <>
              <p>You already have an active application for this study.</p>
              <Link className="button button-primary" to="/applications">Go to My Applications <Icon name="arrow" /></Link>
            </>
          )}
        </div>
      </section>
    )
  }

  return <ApplicationFields study={study} onSubmitted={item => list.updateApplications(items => [item, ...items])} />
}

function ApplicationFields({ study, onSubmitted }: { study: Study; onSubmitted: (application: Application) => void }) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const request = useRef<AbortController | null>(null)
  const [error, setError] = useState('')

  useEffect(() => () => request.current?.abort(), [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const controller = new AbortController()
    request.current = controller
    setBusy(true)
    setError('')
    try {
      const { application } = await api<{ application: Application }>('/api/applications', {
        method: 'POST',
        signal: controller.signal,
        body: JSON.stringify({
          studyId: study.id,
          applicantName: fields.get('applicantName'),
          applicantEmail: fields.get('applicantEmail'),
          age: Number(fields.get('age')),
          diagnosis: fields.get('diagnosis'),
          history: fields.get('history'),
          medications: fields.get('medications'),
        }),
      })
      if (controller.signal.aborted) return
      onSubmitted(application)
      void navigate('/applications?submitted=1', { replace: true })
    } catch (error) {
      if (controller.signal.aborted) return
      setError(errorMessage(error))
      setBusy(false)
    }
  }

  return (
    <section className="container page-content narrow">
      <Link className="back-link" to={`/studies/${study.id}`}><Icon name="back" /> Study details</Link>
      <header className="page-heading">
        <h1>Apply for screening</h1>
        <p>{study.title}</p>
      </header>
      <form className="panel form-stack" autoComplete="off" onSubmit={submit}>
        <p className="notice"><Icon name="info" /> Use a fictional name, email address, and medical information for this classroom demo.</p>
        <div className="form-columns">
          <label className="field-label">
            Full name
            <input name="applicantName" placeholder="Amira Kovač" maxLength={100} required />
          </label>
          <label className="field-label">
            Email address
            <input name="applicantEmail" type="email" placeholder="amira@example.com" maxLength={254} required />
          </label>
        </div>
        <div className="form-columns">
          <label className="field-label">
            Fictional age
            <input name="age" type="number" min="1" max="120" required />
          </label>
          <label className="field-label">
            Diagnosis status
            <select name="diagnosis" defaultValue="" required>
              <option value="" disabled>Choose a diagnosis status</option>
              {conditions.map(condition => <option key={condition}>{condition}</option>)}
            </select>
          </label>
        </div>
        <label className="field-label">
          Relevant medical history
          <textarea name="history" rows={4} maxLength={600} required />
        </label>
        <label className="field-label">
          Current medications (optional)
          <textarea name="medications" rows={3} maxLength={400} />
        </label>
        {error && <p className="notice notice-error" role="alert">{error}</p>}
        <div className="button-row">
          <button className="button button-primary" type="submit" disabled={busy}>
            {busy ? 'Submitting…' : 'Submit application'}<Icon name="arrow" />
          </button>
          <Link className="text-link" to="/applications">My Applications</Link>
        </div>
      </form>
    </section>
  )
}
