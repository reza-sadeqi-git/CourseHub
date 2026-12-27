import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

const ToastContext = createContext(null)
const TYPES = ['success', 'error', 'warning', 'info']
const EXIT_MS = 200

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())
  const nextId = useRef(0)

  const removeToast = useCallback((id) => {
    clearTimeout(timers.current.get(id))
    setToasts((list) => list.map((t) => (t.id === id ? { ...t, leaving: true } : t)))
    // Remove after the exit animation.
    timers.current.set(
      id,
      setTimeout(() => {
        timers.current.delete(id)
        setToasts((list) => list.filter((t) => t.id !== id))
      }, EXIT_MS),
    )
  }, [])

  const showToast = useCallback(
    (message, type = 'info', duration = 3000) => {
      const id = ++nextId.current
      const safeType = TYPES.includes(type) ? type : 'info'
      setToasts((list) => [...list, { id, message, type: safeType, leaving: false }])
      timers.current.set(
        id,
        setTimeout(() => removeToast(id), duration),
      )
      return id
    },
    [removeToast],
  )

  useEffect(() => {
    const active = timers.current
    return () => active.forEach(clearTimeout)
  }, [])

  const value = useMemo(() => ({ showToast, removeToast }), [showToast, removeToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="ch-toast-stack">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`ch-toast ch-toast-${toast.type}${toast.leaving ? ' ch-leaving' : ''}`}
            role={toast.type === 'error' ? 'alert' : 'status'}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              className="btn-close"
              aria-label="Close notification"
              onClick={() => removeToast(toast.id)}
            />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside a <ToastProvider>.')
  return context
}
