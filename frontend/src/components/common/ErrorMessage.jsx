import { AlertTriangle } from 'lucide-react'

function ErrorMessage({ message, onRetry }) {
  if (!message) return null
  return (
    <div className="alert alert-danger d-flex align-items-center justify-content-between gap-2 small">
      <div className="d-flex align-items-center gap-2">
        <AlertTriangle size={16} className="flex-shrink-0" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-sm btn-outline-light" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  )
}

export default ErrorMessage
