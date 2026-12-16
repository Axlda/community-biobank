import { useEffect, useRef, useState, type FormEvent } from 'react'
import { api, errorMessage, type Role, type User } from '../api'
import Dialog from './Dialog'

type Props = {
  initialRole: Role
  initialRegister?: boolean
  onLogin: (user: User) => void
  onClose: () => void
}

export default function TrialLoginDialog({ initialRole, initialRegister = false, onLogin, onClose }: Props) {
  const [mode, setMode] = useState<Role | 'register'>(initialRegister ? 'register' : initialRole)
  const registering = mode === 'register'
  const role: Role = registering ? 'patient' : mode
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const admin = role === 'admin'
  const usernameRef = useRef<HTMLInputElement>(null)

  useEffect(() => { usernameRef.current?.focus() }, [mode])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const credentials = { username: String(fields.get('username')).trim(), password: fields.get('password') }
      const { user } = await api<{ user: User }>(registering ? '/api/register' : '/api/session', {
        method: 'POST',
        body: JSON.stringify(registering ? { ...credentials, name: fields.get('name') } : { ...credentials, role }),
      })
      onLogin(user)
    } catch (error) {
      setError(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  function switchMode(next: Role | 'register') {
    setMode(next)
    setShowPassword(false)
    setError('')
  }

  return (
    <Dialog title={registering ? 'Create a volunteer account' : admin ? 'Admin login' : 'Patient login'} busy={busy} onClose={onClose}>
      <p className="muted dialog-description">
        {registering ? 'Use fictional information to create an account for the classroom demo.' : admin ? 'Use the study team’s classroom demo account to review applications.' :
          'Log in to apply for screening or check an application.'}
      </p>
      <form key={mode} onSubmit={submit} className="form-stack">
        {registering && (
          <label className="field-label">
            Fictional name
            <input name="name" autoComplete="off" required maxLength={100} />
          </label>
        )}
        <label className="field-label">
          Username
          <input ref={usernameRef} name="username" autoComplete="username" required maxLength={registering ? 20 : 40} />
        </label>
        <label className="field-label" htmlFor="demo-password">Password</label>
        <div className="password-field">
          <input id="demo-password" name="password" type={showPassword ? 'text' : 'password'}
            autoComplete={registering ? 'new-password' : 'current-password'} required maxLength={registering ? 64 : 128} />
          <button className="button button-secondary" type="button" aria-controls="demo-password"
            onClick={() => setShowPassword(value => !value)}>
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
        {registering && <p className="muted">Use 3–20 letters, numbers or underscores for the username, and 8–64 password characters with uppercase, lowercase and a number.</p>}
        {error && <p className="notice notice-error" role="alert">{error}</p>}
        <button className="button button-primary full-width" disabled={busy} type="submit">
          {busy ? 'Please wait…' : registering ? 'Create account' : admin ? 'Log in as admin' : 'Log in as patient'}
        </button>
        <button className="text-button modal-switch" type="button" disabled={busy} onClick={() => switchMode(mode === 'patient' ? 'admin' : 'patient')}>
          {mode === 'patient' ? 'Log in as admin' : 'Back to patient login'}
        </button>
        {mode === 'patient' && (
          <button className="text-button modal-switch" type="button" disabled={busy}
            onClick={() => switchMode('register')}>Create a volunteer account</button>
        )}
      </form>
    </Dialog>
  )
}
