import { STATUS_BADGE_MAP } from '../../constants/enums'
import { formatEnumLabel } from '../../utils/formatters'

/**
 * Renders a Bootstrap 5 badge styled consistently for any schema enum value.
 */
function StatusBadge({ value, className = '' }) {
  if (!value) return <span className="text-muted">—</span>
  const variant = STATUS_BADGE_MAP[value] || 'secondary'
  return (
    <span className={`badge text-bg-${variant} ${className}`}>
      {formatEnumLabel(value)}
    </span>
  )
}

export default StatusBadge
