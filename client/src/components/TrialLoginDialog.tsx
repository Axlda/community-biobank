import { useEffect, useRef, useState, type FormEvent } from 'react'
import { api, errorMessage, type Role, type User } from '../api'
import Dialog from './Dialog'

type Props = {
  initialRole: Role
  onLogin: (user: User) => void
  onClose: () => void
}

export default function TrialLoginDialog({ initialRole, onLogin, onClose }: Props) {
  const [role, setRole] = useState(initialRole)
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const admin = role === 'admin'
  const usernameRef = useRef<HTMLInputElement>(null)

  useEffect(() => { usernameRef.current?.focus() }, [role])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const { user } = await api<{ user: User }>('/api/session', {
        method: 'POST',
        body: JSON.stringify({ role, username: String(fields.get('username')).trim(), password: fields.get('password') }),
      })
      onLogin(user)
    } catch (error) {
      setError(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  function switchRole() {
    setRole(admin ? 'patient' : 'admin')
    setShowPassword(false)
    setError('')
  }

  return (
    <Dialog title={admin ? 'Admin login' : 'Patient login'} busy={busy} onClose={onClose}>
      <p className="muted dialog-description">
        {admin ? 'Use the study team’s classroom demo account to review applications.' :
          'Use your classroom demo account to apply for screening or check an application.'}
      </p>
      <form key={role} onSubmit={submit} className="form-stack">
        <label className="field-label">
          Username
          <input ref={usernameRef} name="username" autoComplete="username" required maxLength={40} />
        </label>
        <label className="field-label" htmlFor="demo-password">Password</label>
        <div className="password-field">
          <input id="demo-password" name="password" type={showPassword ? 'text' : 'password'}
            autoComplete="current-password" required maxLength={128} />
          <button className="button button-secondary" type="button" aria-controls="demo-password"
            onClick={() => setShowPassword(value => !value)}>
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
        {error && <p className="notice notice-error" role="alert">{error}</p>}
        <button className="button button-primary full-width" disabled={busy} type="submit">
          {busy ? 'Logging in…' : admin ? 'Log in as admin' : 'Log in as patient'}
        </button>
        <button className="text-button modal-switch" type="button" disabled={busy} onClick={switchRole}>
          {admin ? 'Back to patient login' : 'Log in as admin'}
        </button>
      </form>
    </Dialog>
  )
}
