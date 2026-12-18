import { useToast } from '../../hooks/useToast'

/**
 * Floating Bootstrap 5 toast notifications for API feedback.
 */
function ToastContainer() {
  const { toasts, removeToast } = useToast()

  if (toasts.length === 0) return null

  return (
    <div
      className="toast-container position-fixed bottom-0 end-0 p-3"
      style={{ zIndex: 1090 }}
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast show border-0 shadow text-bg-${toast.type} mb-2`}
          role="alert"
          aria-live="assertive"
        >
          <div className="d-flex align-items-start p-3 gap-2">
            <div className="flex-grow-1">
              <div className="fw-semibold small">{toast.title}</div>
              <div className="small opacity-90">{toast.message}</div>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white btn-sm"
              aria-label="Close"
              onClick={() => removeToast(toast.id)}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export default ToastContainer
