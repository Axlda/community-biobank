import { useEffect, useRef, useState, type FormEvent } from 'react'

export type TrialRole = 'patient' | 'reviewer'

type Props = {
  onLogin: (role: TrialRole) => void
  onClose: () => void
}

const field = 'w-full rounded-md border border-stone-400 bg-white px-3 py-2'

export default function TrialLoginDialog({ onLogin, onClose }: Props) {
  const reviewer = new URLSearchParams(window.location.search).get('login') === 'reviewer'
  const role: TrialRole = reviewer ? 'reviewer' : 'patient'

  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const dialogRef = useRef<HTMLDialogElement>(null)
  const usernameRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    usernameRef.current?.focus()
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const fields = new FormData(event.currentTarget)
    const username = String(fields.get('username') ?? '')
    const password = String(fields.get('password') ?? '')

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      setError('Use 3–20 letters, numbers, or underscores for the username.')
      usernameRef.current?.focus()
      return
    }

    if (
      password.length < 8 ||
      password.length > 64 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      setError(
        'Use an 8–64 character password with an uppercase letter, a lowercase letter, and a number.',
      )
      passwordRef.current?.focus()
      return
    }

    onLogin(role)
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="trial-login-title"
      onCancel={event => {
        event.preventDefault()
        onClose()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-stone-300 bg-white p-6 text-stone-950 shadow-xl backdrop:bg-black/60"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="trial-login-title" className="text-2xl font-semibold">
          {reviewer ? 'Reviewer login' : 'Patient login'}
        </h2>
        <button className="ui-button" type="button" onClick={onClose}>
          Close
        </button>
      </div>

      <p className="mt-3 text-sm text-stone-700">
        Demo login. Use a made-up username and password.
      </p>

      <form className="mt-5 space-y-4" onSubmit={submit} noValidate>
        <div className="space-y-1">
          <label htmlFor="trial-username" className="block font-medium">
            Username
          </label>
          <input
            ref={usernameRef}
            id="trial-username"
            name="username"
            autoComplete="off"
            aria-describedby="trial-username-rules"
            className={field}
            required
            maxLength={20}
          />
          <p id="trial-username-rules" className="text-sm text-stone-700">
            3–20 letters, numbers, or underscores.
          </p>
        </div>

        <div className="space-y-1">
          <label htmlFor="trial-password" className="block font-medium">
            Password
          </label>

          <div className="flex items-center gap-2">
            <input
              ref={passwordRef}
              id="trial-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="off"
              aria-describedby="trial-password-rules"
              className={`${field} trial-password-input min-w-0 flex-1`}
              required
              maxLength={64}
            />
            <button
              className="ui-button shrink-0"
              type="button"
              aria-controls="trial-password"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword(visible => !visible)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <p id="trial-password-rules" className="text-sm text-stone-700">
            8–64 characters, including an uppercase letter, a lowercase letter,
            and a number.
          </p>
        </div>

        {error && (
          <p role="alert" className="trial-login-error text-sm font-medium">
            {error}
          </p>
        )}

        <div className="space-y-3">
          <button className="ui-button w-full" type="submit">
            {reviewer ? 'Log in as reviewer' : 'Log in as patient'}
          </button>

          <p className="text-center text-sm">
            <a
              href={reviewer ? '/applications' : '/applications?login=reviewer'}
              className="font-medium text-emerald-900 underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              {reviewer ? 'Back to patient login' : 'Log in as admin'}
            </a>
          </p>
        </div>
      </form>
    </dialog>
  )
}