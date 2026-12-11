import { useEffect, useState } from 'react'
import { api, errorMessage, type User } from '../api'
import Dialog from '../components/Dialog'
import Icon from '../components/Icon'

const statuses = {
  submitted: {
    title: 'Pending review',
    message: 'Your application is with the study team. Check here for the screening decision.',
    tone: 'amber',
    icon: 'clock',
  },
  invited: {
    title: 'Invited for screening',
    message: 'The study team has invited you to a screening visit at Community Biobank. Eligibility and enrollment are discussed at screening.',
    tone: 'green',
    icon: 'check',
  },
  ineligible: {
    title: 'Not eligible',
    message: 'The study team determined that your fictional application did not meet the study’s eligibility criteria.',
    tone: 'neutral',
    icon: 'info',
  },
  withdrawn: {
    title: 'Application canceled',
    message: 'You canceled this application. You can browse recruiting studies if you want to apply again.',
    tone: 'neutral',
    icon: 'close',
  },
  invitation_cancelled: {
    title: 'Invitation withdrawn',
    message: 'The study team withdrew the screening invitation.',
    tone: 'neutral',
    icon: 'info',
  },
} as const

type Status = keyof typeof statuses

type Application = {
  id: string
  studyId: number
  studyTitle: string
  age: number
  diagnosis: string
  history: string
  medications: string
  status: Status
  submittedAt: string
  updatedAt: string
}

type Confirmation = { kind: 'reset' } | { kind: 'withdraw'; application: Application }

type Decision = 'invited' | 'ineligible' | 'invitation_cancelled'

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/Sarajevo',
})

function StatusBadge({ status }: { status: Status }) {
  const { title, tone, icon } = statuses[status]
  return <span className={`tag status-tag tag-${tone}`}><Icon name={icon} size={16} /> {title}</span>
}

function ApplicationDetails({ item }: { item: Application }) {
  return (
    <dl className="application-details">
      <div><dt>Fictional age</dt><dd>{item.age}</dd></div>
      <div><dt>Diagnosis status</dt><dd>{item.diagnosis}</dd></div>
      <div><dt>Current medications</dt><dd>{item.medications || 'None listed'}</dd></div>
      <div className="history-detail"><dt>Medical history</dt><dd>{item.history}</dd></div>
    </dl>
  )
}

export default function TrialApplications({ user }: { user: User }) {
  const admin = user.role === 'admin'
  const endpoint = admin ? '/api/admin/applications' : '/api/applications'
  const [applications, setApplications] = useState<Application[]>([])
  const [loadKey, setLoadKey] = useState(0)
  const [loadedKey, setLoadedKey] = useState(-1)
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState(
    !admin && new URLSearchParams(window.location.search).get('submitted') === '1' ? 'Application submitted.' : '',
  )
  const [busy, setBusy] = useState(false)
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)
  const loading = loadedKey !== loadKey

  useEffect(() => {
    const controller = new AbortController()
    api<{ applications: Application[] }>(endpoint, { signal: controller.signal })
      .then(data => {
        if (!controller.signal.aborted) {
          setApplications(data.applications)
          setLoadError('')
        }
      })
      .catch(error => {
        if (!controller.signal.aborted) setLoadError(errorMessage(error))
      })
      .finally(() => { if (!controller.signal.aborted) setLoadedKey(loadKey) })
    return () => controller.abort()
  }, [endpoint, loadKey])

  function refresh() {
    setFeedback('')
    setError('')
    setLoadKey(value => value + 1)
  }

  function update(application: Application) {
    setApplications(items => items.map(item => item.id === application.id ? application : item))
    setFeedback(`Application updated. ${statuses[application.status].title}.`)
  }

  async function runAction(action: () => Promise<void>) {
    setBusy(true)
    setFeedback('')
    setError('')
    try {
      await action()
      setConfirmation(null)
    } catch (error) {
      setError(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  function recordDecision(id: string, status: Decision) {
    void runAction(async () => {
      const { application } = await api<{ application: Application }>(`${endpoint}/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      update(application)
    })
  }

  function confirm() {
    if (!confirmation) return
    void runAction(async () => {
      if (confirmation.kind === 'reset') {
        const { count } = await api<{ count: number }>(endpoint, {
          method: 'DELETE',
          body: JSON.stringify({ confirm: true }),
        })
        setApplications([])
        setFeedback(`Cleared ${count} demo ${count === 1 ? 'application' : 'applications'}.`)
      } else {
        const { application } = await api<{ application: Application }>(`${endpoint}/${confirmation.application.id}/withdraw`, {
          method: 'PATCH',
          body: '{}',
        })
        update(application)
      }
    })
  }

  function closeConfirmation() {
    setConfirmation(null)
    setError('')
  }

  const pending = applications.filter(item => item.status === 'submitted').length
  const invited = applications.filter(item => item.status === 'invited').length

  return (
    <section className="container page-content dashboard">
      <header className="page-heading heading-with-action">
        <div>
          <p className="eyebrow">{admin ? 'Study team · Demo admin' : `Signed in as ${user.name} · Fictional patient`}</p>
          <h1>{admin ? 'Admin dashboard' : 'My Applications'}</h1>
          <p>{admin ? 'Review fictional applications and record screening decisions.' :
            'Track your screening applications and cancel an active application.'}</p>
        </div>
        {admin
          ? <button className="button button-danger" type="button" disabled={busy || loading || !!loadError || applications.length === 0}
              onClick={() => { setError(''); setConfirmation({ kind: 'reset' }) }}>Clear all applications</button>
          : <a className="button button-navy" href="/recruiting">Browse recruiting studies <Icon name="arrow" /></a>}
      </header>

      {feedback && <p className="notice notice-success" role="status"><Icon name="check" /> {feedback}</p>}
      {error && !confirmation && <p className="notice notice-error" role="alert">{error}</p>}
      {loadError && !loading && <p className="notice notice-error" role="alert">{loadError}</p>}

      <div className="dashboard-toolbar">
        {admin && !loadError && !loading
          ? <div className="tag-row"><span className="tag">Total <strong>{applications.length}</strong></span>
              <span className="tag tag-amber">Pending <strong>{pending}</strong></span>
              <span className="tag tag-green">Invited <strong>{invited}</strong></span></div>
          : <span />}
        <button className="button button-secondary" type="button" disabled={busy || loading} onClick={refresh}>
          <Icon name="refresh" /> Refresh {admin ? 'queue' : 'applications'}
        </button>
      </div>

      {loading
        ? <p className="muted" role="status">Loading applications…</p>
        : !loadError && (applications.length === 0
          ? <div className="panel empty-state">
              <h2>No applications yet</h2>
              <p>{admin ? 'New patient applications will appear here.' : 'Choose a recruiting study to apply for screening.'}</p>
              {!admin && <a className="text-link" href="/recruiting">Browse recruiting studies</a>}
            </div>
          : <div className="content-stack">
              {applications.map(item => (
                <article className="panel application-card" key={item.id}>
                  <header className="application-card-heading">
                    <div>
                      <p className="record-meta">Submitted <time dateTime={item.submittedAt}>{dateFormat.format(new Date(item.submittedAt))}</time></p>
                      <h2>{item.studyTitle}</h2>
                    </div>
                    <StatusBadge status={item.status} />
                  </header>
                  {admin ? (
                    <details className="review-details">
                      <summary>Review application <Icon name="chevron" /></summary>
                      <ApplicationDetails item={item} />
                      {item.status === 'submitted' && (
                        <div className="review-actions">
                          <a className="text-link" href={`/studies/${item.studyId}`}>Review study criteria</a>
                          <div className="button-row">
                            <button type="button" className="button button-primary" disabled={busy}
                              onClick={() => recordDecision(item.id, 'invited')}>Invite for screening</button>
                            <button type="button" className="button button-secondary" disabled={busy}
                              onClick={() => recordDecision(item.id, 'ineligible')}>Mark as ineligible</button>
                          </div>
                        </div>
                      )}
                      {item.status === 'invited' && (
                        <button type="button" className="button button-danger" disabled={busy}
                          onClick={() => recordDecision(item.id, 'invitation_cancelled')}>Withdraw invitation</button>
                      )}
                    </details>
                  ) : (
                    <>
                      <p className="notice status-message">{statuses[item.status].message}</p>
                      <ApplicationDetails item={item} />
                      <div className="application-card-footer">
                        <a className="text-link" href={`/studies/${item.studyId}`}>Study details and compensation</a>
                        {(item.status === 'submitted' || item.status === 'invited') && (
                          <button className="button button-danger" type="button" disabled={busy}
                            onClick={() => { setError(''); setConfirmation({ kind: 'withdraw', application: item }) }}>
                            Cancel application
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </article>
              ))}
            </div>)}

      {confirmation && (
        <Dialog title={confirmation.kind === 'reset' ? 'Clear all applications?' : 'Cancel this application?'}
          onClose={closeConfirmation} busy={busy}>
          <p className="dialog-description muted">{confirmation.kind === 'reset'
            ? `This permanently deletes all ${applications.length} fictional applications and their screening decisions from the demo.`
            : `Your application for ${confirmation.application.studyTitle} will be marked as canceled.`}</p>
          {error && <p className="notice notice-error" role="alert">{error}</p>}
          <div className="button-row dialog-actions">
            <button className="button button-secondary" type="button" onClick={closeConfirmation} disabled={busy}>
              {confirmation.kind === 'reset' ? 'Keep applications' : 'Keep application'}
            </button>
            <button className="button button-danger-solid" type="button" onClick={confirm} disabled={busy}>
              {busy ? 'Saving…' : confirmation.kind === 'reset' ? 'Clear all applications' : 'Cancel application'}
            </button>
          </div>
        </Dialog>
      )}
    </section>
  )
}
