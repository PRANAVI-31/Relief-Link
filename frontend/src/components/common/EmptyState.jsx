import { Inbox } from 'lucide-react'

function EmptyState({ title = 'No records found', description, action }) {
  return (
    <div className="text-center py-5 px-3 text-muted">
      <Inbox size={36} className="mb-2 opacity-50" />
      <div className="fw-semibold text-dark">{title}</div>
      {description && <p className="small mb-3 mt-1">{description}</p>}
      {action}
    </div>
  )
}

export default EmptyState
