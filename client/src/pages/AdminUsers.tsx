import { useEffect, useState } from 'react'
import { api, ApiError, errorMessage, type User } from '../api'
import Dialog from '../components/Dialog'

type Account = User & { active: boolean }

export default function AdminUsers({ user, onSessionInvalid }: { user: User; onSessionInvalid: (user: User) => void }) {
  const [accounts, setAccounts] = useState<Account[] | null>(null)
  const [query, setQuery] = useState('')
  const [role, setRole] = useState('all')
  const [status, setStatus] = useState('all')
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [selected, setSelected] = useState<Account | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    api<{ users: Account[] }>('/api/admin/users', { signal: controller.signal })
      .then(result => {
        if (!controller.signal.aborted) setAccounts(result.users)
      })
      .catch(error => {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === 401) onSessionInvalid(user)
        else setError(errorMessage(error))
      })
    return () => controller.abort()
  }, [user, onSessionInvalid])

  const search = query.trim().toLowerCase()
  const visible = accounts?.filter(account =>
    account.username.includes(search) && (role === 'all' || account.role === role) &&
    (status === 'all' || account.active === (status === 'active')),
  )

  async function changeStatus() {
    if (!selected) return
    setBusy(true)
    setError('')
    setFeedback('')
    try {
      const result = await api<{ user: Account }>('/api/admin/users/' + encodeURIComponent(selected.username), {
        method: 'PATCH',
        body: JSON.stringify({ active: !selected.active }),
      })
      setAccounts(current => current?.map(account => account.username === result.user.username ? result.user : account) ?? null)
      setFeedback(result.user.username + (result.user.active ? ' is active.' : ' is inactive.'))
      setSelected(null)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) onSessionInvalid(user)
      else setError(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="container page-content dashboard">
      <header className="page-heading">
        <p className="eyebrow">Study team</p>
        <h1>Users</h1>
        <p>Manage volunteer accounts and their access to the study portal.</p>
      </header>
      {feedback && <p className="notice notice-success" role="status">{feedback}</p>}
      {error && !selected && <p className="notice notice-error" role="alert">{error}</p>}
      <div className="account-filters">
        <label className="field-label">
          Search by username
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <label className="field-label">
          Account role
          <select value={role} onChange={event => setRole(event.target.value)}>
            <option value="all">All roles</option><option value="patient">Volunteer</option><option value="admin">Staff</option>
          </select>
        </label>
        <label className="field-label">
          Account status
          <select value={status} onChange={event => setStatus(event.target.value)}>
            <option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option>
          </select>
        </label>
      </div>
      {!accounts && !error && <p role="status">Loading accounts…</p>}
      {visible && (visible.length ? (
        <ul className="content-stack">
          {visible.map(account => (
            <li className="panel account-row" key={account.username}>
              <div>
                <strong>{account.username}</strong>
                <p className="muted">{account.name} · {account.role === 'admin' ? 'Staff' : 'Volunteer'}</p>
              </div>
              <div className="button-row">
                <span className={'tag ' + (account.active ? 'tag-green' : '')}>{account.active ? 'Active' : 'Inactive'}</span>
                {account.role === 'patient' && (
                  <button type="button" className="button button-secondary" onClick={() => { setError(''); setSelected(account) }}>
                    {account.active ? 'Deactivate' : 'Reactivate'}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="panel empty-state">No accounts match your filters.</p>)}
      {selected && (
        <Dialog title={selected.active ? 'Deactivate volunteer?' : 'Reactivate volunteer?'} busy={busy}
          onClose={() => { setError(''); setSelected(null) }}>
          <p className="dialog-description muted">{selected.active
            ? `${selected.username} will be signed out. Their applications will stay in the review history.`
            : `${selected.username} will be able to sign in again.`}</p>
          {error && <p className="notice notice-error" role="alert">{error}</p>}
          <div className="button-row dialog-actions">
            <button type="button" className="button button-secondary" disabled={busy}
              onClick={() => { setError(''); setSelected(null) }}>Cancel</button>
            <button type="button" className="button button-primary" disabled={busy} onClick={() => void changeStatus()}>
              {busy ? 'Saving…' : selected.active ? 'Deactivate account' : 'Reactivate account'}
            </button>
          </div>
        </Dialog>
      )}
    </section>
  )
}
