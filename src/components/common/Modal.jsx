import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  showCloseButton = true,
  closeOnEscape = true,
  footer,
}) {
  const [isRendered, setIsRendered] = useState(isOpen)
  const dialogRef = useRef(null)
  const titleId = useId()

  if (isOpen && !isRendered) setIsRendered(true)

  // Keep the modal mounted while the closing animation runs.
  useEffect(() => {
    if (isOpen) return
    const timer = setTimeout(() => setIsRendered(false), 200)
    return () => clearTimeout(timer)
  }, [isOpen])

  // Lock page scroll and manage focus while open.
  useEffect(() => {
    if (!isOpen) return
    const previousOverflow = document.body.style.overflow
    const previousFocus = document.activeElement
    document.body.style.overflow = 'hidden'
    if (!dialogRef.current.contains(document.activeElement)) dialogRef.current.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      previousFocus?.focus?.()
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && closeOnEscape) onClose?.()
      if (event.key !== 'Tab') return
      // Keep keyboard focus inside the dialog.
      const items = [...dialogRef.current.querySelectorAll(FOCUSABLE)]
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      const outside = !items.includes(active)
      if (!first) event.preventDefault()
      else if (event.shiftKey && (active === first || outside)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, closeOnEscape, onClose])

  if (!isRendered) return null

  // The backdrop has no click handler: clicking outside must not close.
  return createPortal(
    <div className={`ch-backdrop${isOpen ? '' : ' ch-leaving'}`}>
      <div
        className="ch-modal"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="ch-modal-header">
          <h2 className="ch-modal-title" id={titleId}>
            {title}
          </h2>
          {showCloseButton && (
            <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
          )}
        </div>
        <div className="ch-modal-body">{children}</div>
        {footer && <div className="ch-modal-footer">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
