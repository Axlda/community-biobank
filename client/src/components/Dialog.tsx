import { useEffect, useRef, type ReactNode } from 'react'
import Icon from './Icon'

type Props = {
  title: string
  onClose: () => void
  children: ReactNode
  busy?: boolean
}

export default function Dialog({ title, onClose, children, busy }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    const trigger = document.activeElement
    dialog?.showModal()
    return () => {
      dialog?.close()
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus()
    }
  }, [])

  return (
    <dialog ref={ref} className="dialog" aria-labelledby="dialog-title" onCancel={event => {
      event.preventDefault()
      if (!busy) onClose()
    }}>
      <div className="dialog-heading">
        <h2 id="dialog-title">{title}</h2>
        <button className="icon-button" aria-label="Close dialog" type="button" disabled={busy} onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
