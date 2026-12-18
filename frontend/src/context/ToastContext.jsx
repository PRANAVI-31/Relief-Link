import { useCallback, useState } from 'react'
import { extractApiError } from '../utils/formatters'
import { ToastContext } from './context'

/**
 * Global toast notification provider supporting API error extraction.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const addToast = useCallback(
    (type, title, message, durationMs = 5000) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      setToasts((prev) => [...prev, { id, type, title, message }])
      if (durationMs > 0) {
        setTimeout(() => removeToast(id), durationMs)
      }
    },
    [removeToast],
  )

  const showSuccess = useCallback(
    (message, title = 'Success') => addToast('success', title, message, 4000),
    [addToast],
  )

  const showWarning = useCallback(
    (message, title = 'Attention') => addToast('warning', title, message, 5500),
    [addToast],
  )

  const showApiError = useCallback(
    (error, fallbackTitle = 'Request Error') => {
      const parsed = extractApiError(error)
      addToast('danger', fallbackTitle, parsed.message, 6500)
      return parsed
    },
    [addToast],
  )

  return (
    <ToastContext.Provider
      value={{ toasts, removeToast, showSuccess, showWarning, showApiError }}
    >
      {children}
    </ToastContext.Provider>
  )
}
