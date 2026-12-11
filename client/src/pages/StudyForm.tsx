import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { ApiError, api, errorMessage } from '../api'
import Icon from '../components/Icon'
import type { Study } from '../hooks/useStudies'

type Props = { study?: Study; onSaved: (study: Study) => void; refreshStudies: () => Promise<boolean> }

export default function StudyForm({ study, onSaved, refreshStudies }: Props) {
  const navigate = useNavigate()
  const [original] = useState(study)
  const [status, setStatus] = useState<Study['status']>(original?.status ?? 'Recruiting')
  const back = original ? '/admin?view=studies' : '/admin'
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [conflict, setConflict] = useState<'refreshing' | 'ready' | 'failed' | null>(null)
  const submission = useRef<{ fields: string; id: string } | null>(null)
  const request = useRef<AbortController | null>(null)
  const recruiting = status === 'Recruiting'

  useEffect(() => () => request.current?.abort(), [])

  async function refreshAfterConflict() {
    setConflict('refreshing')
    setConflict(await refreshStudies() ? 'ready' : 'failed')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (conflict) return
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    const details = { ...fields, status, demo: recruiting || fields.source === 'fictional' }
    const serialized = JSON.stringify(details)
    if (!original && submission.current?.fields !== serialized) {
      submission.current = { fields: serialized, id: crypto.randomUUID() }
    }

    const endpoint = original ? `/api/admin/studies/${original.id}` : '/api/admin/studies'
    const payload = original ? { ...details, version: original.version } : { ...details, submissionId: submission.current?.id }

    const controller = new AbortController()
    request.current = controller
    setBusy(true)
    setError('')
    try {
      const { study } = await api<{ study: Study }>(endpoint, {
        method: original ? 'PATCH' : 'POST',
        signal: controller.signal,
        body: JSON.stringify(payload),
      })
      if (controller.signal.aborted) return
      onSaved(study)
      void navigate(`/studies/${study.id}`, { replace: true, state: original ? { studyUpdated: true } : { studyAdded: true } })
    } catch (error) {
      if (controller.signal.aborted) return
      setError(errorMessage(error))
      if (original && error instanceof ApiError && error.status === 409) await refreshAfterConflict()
    } finally {
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  return (
    <section className="container page-content narrow">
      <Link className="back-link" to={back}><Icon name="back" /> {original ? 'Manage studies' : 'Admin dashboard'}</Link>
      <header className="page-heading">
        <h1>{original ? 'Edit study' : 'Add study'}</h1>
        <p>{original?.title ?? 'Publish a fictional recruiting study or add completed research to the public Study Library.'}</p>
      </header>

      <form className="panel form-stack study-form" onSubmit={submit}>
        <div className="form-columns">
          <label className="field-label">
            Publish to
            <select name="status" value={status} onChange={event => {
              setStatus(event.target.value === 'Completed' ? 'Completed' : 'Recruiting')
              if (!conflict) setError('')
            }}>
              <option value="Recruiting">Recruiting Studies</option>
              <option value="Completed">Study Library</option>
            </select>
          </label>
          <label className="field-label">
            Study type (optional)
            <input name="studyType" defaultValue={original?.study_type} maxLength={80} placeholder={recruiting ? 'Clinical trial' : 'Research study'} />
          </label>
        </div>
        <fieldset hidden={recruiting} disabled={recruiting}>
          <label className="field-label">
            Study source
            <select name="source" defaultValue={original?.demo === false ? 'published' : 'fictional'}>
              <option value="fictional">Fictional example</option>
              <option value="published">Published study</option>
            </select>
          </label>
        </fieldset>
        <label className="field-label">
          Study title
          <input name="title" defaultValue={original?.title} maxLength={160} required />
        </label>
        <div>
          <label className="field-label">
            Topics
            <input name="topics" defaultValue={original?.topics.join(',')} maxLength={300} placeholder="Diabetes, prevention" aria-describedby="study-topics-hint" required />
          </label>
          <p id="study-topics-hint" className="field-hint">Separate topics with commas to make the study easier to find.</p>
        </div>
        <label className="field-label">
          Short summary
          <textarea name="summary" defaultValue={original?.summary ?? undefined} rows={3} maxLength={800} required />
        </label>

        {/* Keep both drafts mounted and exclude the inactive fields from submission and validation. */}
        <fieldset className="form-stack" hidden={!recruiting} disabled={!recruiting} aria-label="Recruiting study details">
          <label className="field-label">
            Who can apply
            <textarea name="eligibility" defaultValue={original?.eligibility ?? undefined} rows={3} maxLength={1000} required />
          </label>
          <label className="field-label">
            What participation involves
            <textarea name="visits" defaultValue={original?.visits ?? undefined} rows={3} maxLength={1000} required />
          </label>
          {original && (
            <label className="field-label">
              Study design (optional)
              <textarea name="methods" defaultValue={original.status === 'Recruiting' ? original.methods ?? undefined : undefined}
                rows={3} maxLength={1600} />
            </label>
          )}
          <label className="field-label">
            Compensation (optional)
            <textarea name="compensation" defaultValue={original?.compensation ?? undefined} rows={2} maxLength={500} />
          </label>
        </fieldset>
        <fieldset className="form-stack" hidden={recruiting} disabled={recruiting} aria-label="Completed study details">
          <label className="field-label">
            Methods
            <textarea name="methods" defaultValue={original?.status === 'Completed' ? original.methods ?? undefined : undefined}
              rows={3} maxLength={1600} required />
          </label>
          <label className="field-label">
            Key findings
            <textarea name="findings" defaultValue={original?.findings ?? undefined} rows={3} maxLength={1600} required />
          </label>
        </fieldset>

        <label className="field-label">
          {recruiting ? 'Study link (optional)' : 'Original paper link (optional)'}
          <input name="paperUrl" defaultValue={original?.paperUrl ?? undefined} type="url" placeholder="https://example.com" maxLength={1600} />
        </label>
        {error && <p className="notice notice-error" role="alert">{error}</p>}
        {conflict === 'refreshing' && <p className="muted" role="status">Loading the latest study details…</p>}
        {conflict === 'failed' && (
          <button className="button button-secondary fit-width" type="button" onClick={() => void refreshAfterConflict()}>
            Retry loading study details
          </button>
        )}
        <div className="button-row">
          <button className="button button-primary" type="submit" disabled={busy || conflict !== null}>
            {busy ? 'Saving…' : original ? 'Save changes' : 'Publish study'} <Icon name="arrow" />
          </button>
          <Link className="text-link" to={back}>Cancel</Link>
        </div>
      </form>
    </section>
  )
}
