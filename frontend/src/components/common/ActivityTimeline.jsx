import { formatDateTime } from '../../utils/formatters'
import EmptyState from './EmptyState'
import StatusBadge from './StatusBadge'

/**
 * Chronological vertical timeline for `audit_events`.
 */
function ActivityTimeline({ events, emptyTitle = 'No activity recorded yet' }) {
  if (!events || events.length === 0) {
    return <EmptyState title={emptyTitle} />
  }

  return (
    <div className="rl-timeline-line d-flex flex-column gap-3 my-2">
      {events.map((ev) => (
        <div key={ev.audit_id} className="position-relative pb-2">
          <span className="rl-timeline-dot" />
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <code className="small fw-semibold">{ev.action}</code>
              <span className="small text-muted">
                {ev.entity_type} {ev.entity_id ? `#${ev.entity_id}` : ''}
              </span>
            </div>
            <span className="small text-muted">{formatDateTime(ev.created_at)}</span>
          </div>
          <div className="small mt-1">{ev.description}</div>
          <div className="small text-muted mt-1 d-flex align-items-center gap-2">
            <span>Actor: {ev.actor_name || `User #${ev.actor_id}`}</span>
            {ev.actor_role && <StatusBadge value={ev.actor_role} />}
          </div>
        </div>
      ))}
    </div>
  )
}

export default ActivityTimeline
