import { useState, type FormEvent } from 'react'
import { api, errorMessage } from '../api'
import Icon from '../components/Icon'
import type { Study } from '../hooks/useStudies'

const conditions = ['Type 2 diabetes', 'Another condition', 'No diagnosis']

export default function ApplicationForm({ study }: { study: Study }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      await api('/api/applications', {
        method: 'POST',
        body: JSON.stringify({
          studyId: study.id,
          age: Number(fields.get('age')),
          diagnosis: fields.get('diagnosis'),
          history: fields.get('history'),
          medications: fields.get('medications'),
        }),
      })
      window.location.assign('/applications?submitted=1')
    } catch (error) {
      setError(errorMessage(error))
      setBusy(false)
    }
  }

  return (
    <section className="container page-content narrow">
      <a className="back-link" href={`/studies/${study.id}`}><Icon name="back" /> Study details</a>
      <header className="page-heading">
        <h1>Apply for screening</h1>
        <p>{study.title}</p>
      </header>
      <form className="panel form-stack" onSubmit={submit}>
        <p className="notice"><Icon name="info" /> Use fictional medical information for this classroom demo.</p>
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
          <a className="text-link" href="/applications">My Applications</a>
        </div>
      </form>
    </section>
  )
}
