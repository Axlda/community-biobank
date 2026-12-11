import { useState } from 'react'
import { Link } from 'react-router'
import { ApiError, api, errorMessage } from '../api'
import Dialog from '../components/Dialog'
import Icon from '../components/Icon'
import type { Study, StudyCatalogActions } from '../hooks/useStudies'

const sections = [
  { status: 'Recruiting', title: 'Recruiting Studies' },
  { status: 'Completed', title: 'Study Library' },
] as const

export default function ManageStudies({ studies }: { studies: StudyCatalogActions }) {
  const { catalog } = studies
  const [selected, setSelected] = useState<Study | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  function openDelete(study: Study) {
    setError('')
    setFeedback('')
    setSelected(study)
  }

  function closeDelete() {
    setError('')
    setSelected(null)
  }

  async function confirmDelete() {
    if (!selected) return
    setDeleting(true)
    setError('')
    try {
      await api(`/api/admin/studies/${selected.id}`, {
        method: 'DELETE',
        body: JSON.stringify({ version: selected.version, confirm: true }),
      })
      studies.deleteStudy(selected.id)
      setFeedback(`Deleted ${selected.title} from the public catalog.`)
      setSelected(null)
    } catch (error) {
      setError(errorMessage(error))
      if (error instanceof ApiError && error.status === 409) {
        setSelected(null)
        void studies.refresh()
      }
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section className="container page-content dashboard">
      <Link className="back-link" to="/admin"><Icon name="back" /> Admin dashboard</Link>
      <header className="page-heading heading-with-action">
        <div>
          <h1>Manage studies</h1>
          <p>Update or remove studies from the public catalog.</p>
        </div>
        <Link className="button button-primary" to="/admin/studies/new">Add study <Icon name="arrow" /></Link>
      </header>
      {feedback && <p className="notice notice-success study-notice" role="status"><Icon name="check" /> {feedback}</p>}
      {error && !selected && <p className="notice notice-error study-notice" role="alert">{error}</p>}
      {catalog.status === 'loading' && <p className="muted" role="status">Loading studies…</p>}
      {catalog.status === 'error' && (
        <div className="content-stack">
          <p className="notice notice-error" role="alert">{catalog.message}</p>
          <button className="button button-secondary fit-width" type="button" onClick={() => void studies.refresh()}>Reload studies</button>
        </div>
      )}
      {catalog.status === 'ready' && (
        <div className="content-stack">
          {sections.map(({ status, title }) => {
            const matches = catalog.studies.filter(study => study.status === status)
            return (
              <section className="panel managed-studies" key={status}>
                <h2>{title}</h2>
                {matches.length ? (
                  <ul>
                    {matches.map(study => (
                      <li className="managed-study" key={study.id}>
                        <div>
                          <h3><Link className="text-link" to={`/studies/${study.id}`}>{study.title}</Link></h3>
                          <p className="record-meta">{study.demo ? 'Fictional study' : 'Published study'} · {study.study_type}</p>
                        </div>
                        <div className="button-row">
                          <Link className="button button-secondary" to={`/admin?edit=${study.id}`}
                            aria-label={`Edit ${study.title}`}>Edit</Link>
                          <button className="button button-danger" type="button" onClick={() => openDelete(study)}
                            aria-label={`Delete ${study.title}`}>Delete</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : <p className="muted">There are no studies in this section.</p>}
              </section>
            )
          })}
        </div>
      )}
      {selected && (
        <Dialog title="Delete study?" onClose={closeDelete} busy={deleting}>
          <p className="dialog-description muted">
            <strong>{selected.title}</strong> will be removed from the public catalog.
            Existing applications will stay in the dashboard.
          </p>
          {error && <p className="notice notice-error" role="alert">{error}</p>}
          <div className="button-row dialog-actions">
            <button className="button button-secondary" type="button" disabled={deleting} onClick={closeDelete}>Keep study</button>
            <button className="button button-danger-solid" type="button" disabled={deleting} onClick={() => void confirmDelete()}>
              {deleting ? 'Deleting…' : 'Delete study'}
            </button>
          </div>
        </Dialog>
      )}
    </section>
  )
}
