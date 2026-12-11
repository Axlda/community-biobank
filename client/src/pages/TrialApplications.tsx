import { useState, type FormEvent } from 'react'
import TrialLoginDialog, { type TrialRole } from '../components/TrialLoginDialog'

const storageKey = 'community-biobank-demo-applications'
const conditions = ['Type 2 diabetes', 'Another condition', 'No diagnosis'] as const

type Status =
  | 'Submitted'
  | 'Invited for screening'
  | 'Not eligible'
  | 'Withdrawn by patient'
  | 'Invitation cancelled'

type Application = {
  id: string
  age: number | null
  condition: string
  history: string
  medications: string
  status: Status
}

function readApplications(): Application[] {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    if (Array.isArray(saved)) return saved

    // Convert the two preset records from the original role-switch demo.
    return (['a', 'b'] as const).flatMap(id => {
      const status = saved?.[id]
      if (
        status !== 'Submitted' &&
        status !== 'Invited for screening' &&
        status !== 'Not eligible'
      ) return []

      return [{
        id,
        age: null,
        condition: id === 'a' ? 'Type 2 diabetes' : 'No diagnosis',
        history: 'Preset profile from the previous demo.',
        medications: '',
        status,
      }]
    })
  } catch {
    return []
  }
}

const card = 'space-y-4 rounded-xl border border-stone-300 bg-white p-5 sm:p-6'
const field = 'mt-1 w-full rounded-md border border-stone-400 bg-white px-3 py-2'
const primary = 'rounded-md bg-emerald-900 px-4 py-2 font-medium text-white hover:bg-emerald-800'
const secondary = 'rounded-md border border-stone-400 px-4 py-2 font-medium'

export default function TrialApplications() {
  const [role, setRole] = useState<TrialRole | null>(null)
  const [showLogin, setShowLogin] = useState(true)
  const [applications, setApplications] = useState(readApplications)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)


  const hasActiveApplication = applications.some(
    item => item.status === 'Submitted' || item.status === 'Invited for screening',
  )

  function save(next: Application[]) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setApplications(next)
      setError('')
      return true
    } catch {
      setError('This browser could not save your demo changes.')
      return false
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (hasActiveApplication) return

    const form = event.currentTarget
    const fields = new FormData(form)
    const age = Number(fields.get('age'))
    const condition = String(fields.get('condition') ?? '')
    const history = String(fields.get('history') ?? '').trim()
    const medications = String(fields.get('medications') ?? '').trim()

    if (
      !Number.isInteger(age) || age < 1 || age > 120 ||
      !conditions.some(option => option === condition) || !history
    ) {
      setError('Enter a fictional age, diagnosis status, and relevant medical history.')
      return
    }

    const saved = save([
      { id: crypto.randomUUID(), age, condition, history, medications, status: 'Submitted' },
      ...applications,
    ])

    if (saved) form.reset()
  }

  function changeStatus(id: string, status: Status) {
    save(applications.map(item => item.id === id ? { ...item, status } : item))
  }

  if (!role) {
  return (
    <section className="max-w-3xl space-y-5">
      <a className="text-sm font-medium underline" href="/studies/2">
        Back to the demo trial
      </a>
      <h1 className="text-4xl font-semibold tracking-tight">Trial applications</h1>
      <p className="text-stone-700">
        Sign in to use the Community Treatment Study demo.
      </p>
      <button className="ui-button" type="button" onClick={() => setShowLogin(true)}>
        Log in to trial demo
      </button>

      {showLogin && (
        <TrialLoginDialog
          onClose={() => setShowLogin(false)}
          onLogin={nextRole => {
            setRole(nextRole)
            setShowLogin(false)
          }}
        />
      )}
    </section>
  )
}

  return (
    <section className="max-w-3xl space-y-5">
      <a className="text-sm font-medium underline" href="/studies/2">Back to the demo trial</a>
      <h1 className="text-4xl font-semibold tracking-tight">Trial applications</h1>
      <p className="text-stone-700">
        Community Treatment Study. Use fictional medical information for this classroom demo.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <p>Viewing as: <strong>{role === 'patient' ? 'Patient' : 'Reviewer'}</strong></p>
        <button
          className="ui-button"
          type="button"
          onClick={() => {
            setError('')
            setRole(null)
            setShowLogin(true)
          }}
        >
          Log out
        </button>
      </div>

      {error && <p role="alert">{error}</p>}

      {role === 'patient' ? (
        <>
          {!hasActiveApplication && (
            <form className={card} onSubmit={submit}>
              <h2 className="text-2xl font-semibold">Apply for screening</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block font-medium">
                  Age
                  <input className={field} name="age" type="number" min="1" max="120" required />
                </label>
                <label className="block font-medium">
                  Diagnosis status
                  <select className={field} name="condition" defaultValue="" required>
                    <option value="" disabled>Choose a diagnosis status</option>
                    {conditions.map(condition => <option key={condition}>{condition}</option>)}
                  </select>
                </label>
              </div>

              <label className="block font-medium">
                Relevant medical history
                <textarea className={field} name="history" rows={3} maxLength={600} required />
              </label>
              <label className="block font-medium">
                Current medications (optional)
                <textarea className={field} name="medications" rows={2} maxLength={400} />
              </label>
              <button className={primary} type="submit">Submit application</button>
            </form>
          )}

          <section aria-labelledby="my-applications" className={card}>
            <h2 id="my-applications" className="text-2xl font-semibold">My Applications</h2>
            {applications.length === 0 && <p>No applications yet.</p>}

            {applications.map(item => (
              <article key={item.id} className="space-y-2 border-t border-stone-300 pt-4">
                <h3 className="font-semibold">Community Treatment Study</h3>
                <p role="status">Status: <strong>{item.status}</strong></p>
                {(item.status === 'Submitted' || item.status === 'Invited for screening') && (
                  <button
                    className={secondary}
                    type="button"
                    onClick={() => changeStatus(item.id, 'Withdrawn by patient')}
                  >
                    Cancel application
                  </button>
                )}
              </article>
            ))}
          </section>
        </>
      ) : (
        <section className={card}>
          <h2 className="text-2xl font-semibold">Reviewer dashboard</h2>
          <p>Demo criterion: adult with documented type 2 diabetes. Review the application before recording a decision.</p>
          {applications.length === 0 && <p>No applications yet.</p>}

          {applications.map(item => (
            <article key={item.id} className="space-y-3 border-t border-stone-300 pt-4">
              <p role="status">Status: <strong>{item.status}</strong></p>
              <dl className="space-y-2">
                <div>
                  <dt className="font-semibold">Age</dt>
                  <dd>{item.age ?? 'Unspecified'}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Diagnosis status</dt>
                  <dd>{item.condition}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Medical history</dt>
                  <dd className="whitespace-pre-wrap break-words">{item.history}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Current medications</dt>
                  <dd className="whitespace-pre-wrap break-words">
                    {item.medications || 'None listed'}
                  </dd>
                </div>
              </dl>

              {item.status === 'Submitted' && (
                <div className="flex flex-wrap gap-2">
                  <button
                    className={primary}
                    type="button"
                    onClick={() => changeStatus(item.id, 'Invited for screening')}
                  >
                    Invite for screening
                  </button>
                  <button
                    className={secondary}
                    type="button"
                    onClick={() => changeStatus(item.id, 'Not eligible')}
                  >
                    Mark not eligible
                  </button>
                </div>
              )}

              {item.status === 'Invited for screening' && (
                <button
                  className={secondary}
                  type="button"
                  onClick={() => changeStatus(item.id, 'Invitation cancelled')}
                >
                  Cancel invitation
                </button>
              )}
            </article>
          ))}
        </section>
      )}
    </section>
  )
}