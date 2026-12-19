import Dialog from './Dialog'

type Props = {
  onClose: () => void
  onConfirm: () => void
  loggingOut: boolean
}

export default function LogoutDialog({
  onClose,
  onConfirm,
  loggingOut,
}: Props) {
  return (
    <Dialog
      title="Sign out?"
      busy={loggingOut}
      onClose={onClose}
    >
      <p className="muted dialog-description">
        Are you sure you want to sign out of your account?
      </p>

      <div className="button-row dialog-actions">
        <button
          type="button"
          className="button button-secondary"
          disabled={loggingOut}
          onClick={onClose}
        >
          Cancel
        </button>

        <button
          type="button"
          className="button button-primary"
          disabled={loggingOut}
          onClick={onConfirm}
        >
          {loggingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </Dialog>
  )
}