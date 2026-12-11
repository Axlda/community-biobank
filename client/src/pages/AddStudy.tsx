import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { api, errorMessage } from '../api'
import Icon from '../components/Icon'
import type { Study } from '../hooks/useStudies'

export default function AddStudy({ onAdded }: { onAdded: (study: Study) => void }) {
  const navigate = useNavigate()
  const [status, setStatus] = useState<Study['status']>('Recruiting')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const submission = useRef<{ fields: string; id: string } | null>(null)
  const request = useRef<AbortController | null>(null)
  const recruiting = status === 'Recruiting'

  useEffect(() => () => request.current?.abort(), [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    const details = { ...fields, status, demo: recruiting || fields.source === 'fictional' }
    const serialized = JSON.stringify(details)
    if (submission.current?.fields !== serialized) {
      submission.current = { fields: serialized, id: crypto.randomUUID() }
    }

    const controller = new AbortController()
    request.current = controller
    setBusy(true)
    setError('')
    try {
      const { study } = await api<{ study: Study }>('/api/admin/studies', {
        method: 'POST',
        signal: controller.signal,
        body: JSON.stringify({ ...details, submissionId: submission.current.id }),
      })
      if (controller.signal.aborted) return
      onAdded(study)
      void navigate(`/studies/${study.id}`, { replace: true, state: { studyAdded: true } })
    } catch (error) {
      if (!controller.signal.aborted) setError(errorMessage(error))
    } finally {
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  return (
    <section className="container page-content narrow">
      <Link className="back-link" to="/admin"><Icon name="back" /> Admin dashboard</Link>
      <header className="page-heading">
        <h1>Add study</h1>
        <p>Publish a fictional recruiting study or add completed research to the public Study Library.</p>
      </header>

      <form className="panel form-stack" onSubmit={submit}>
        <div className="form-columns">
          <label className="field-label">
            Publish to
            <select name="status" value={status} onChange={event => {
              setStatus(event.target.value === 'Completed' ? 'Completed' : 'Recruiting')
              setError('')
            }}>
              <option value="Recruiting">Recruiting Studies</option>
              <option value="Completed">Study Library</option>
            </select>
          </label>
          <label className="field-label">
            Study type (optional)
            <input name="studyType" maxLength={80} placeholder={recruiting ? 'Clinical trial' : 'Research study'} />
          </label>
        </div>
        {!recruiting && (
          <label className="field-label">
            Study source
            <select name="source" defaultValue="fictional">
              <option value="fictional">Fictional example</option>
              <option value="published">Published study</option>
            </select>
          </label>
        )}
        <label className="field-label">
          Study title
          <input name="title" maxLength={160} required />
        </label>
        <div>
          <label className="field-label">
            Topics
            <input name="topics" maxLength={300} placeholder="Diabetes, prevention" aria-describedby="study-topics-hint" required />
          </label>
          <p id="study-topics-hint" className="field-hint">Separate topics with commas to make the study easier to find.</p>
        </div>
        <label className="field-label">
          Short summary
          <textarea name="summary" rows={3} maxLength={800} required />
        </label>

        {recruiting ? (
          <>
            <label className="field-label">
              Who can apply
              <textarea name="eligibility" rows={3} maxLength={1000} required />
            </label>
            <label className="field-label">
              What participation involves
              <textarea name="visits" rows={3} maxLength={1000} required />
            </label>
            <label className="field-label">
              Compensation (optional)
              <textarea name="compensation" rows={2} maxLength={500} />
            </label>
          </>
        ) : (
          <>
            <label className="field-label">
              Methods
              <textarea name="methods" rows={3} maxLength={1600} required />
            </label>
            <label className="field-label">
              Key findings
              <textarea name="findings" rows={3} maxLength={1600} required />
            </label>
          </>
        )}

        <label className="field-label">
          {recruiting ? 'Study link (optional)' : 'Original paper link (optional)'}
          <input name="paperUrl" type="url" placeholder="https://example.com" maxLength={1600} />
        </label>
        {error && <p className="notice notice-error" role="alert">{error}</p>}
        <div className="button-row">
          <button className="button button-primary" type="submit" disabled={busy}>
            {busy ? 'Publishing…' : 'Publish study'} <Icon name="arrow" />
          </button>
          <Link className="text-link" to="/admin">Cancel</Link>
        </div>
      </form>
    </section>
  )
}
