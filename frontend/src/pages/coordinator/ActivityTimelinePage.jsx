import { Activity } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import ActivityTimeline from '../../components/common/ActivityTimeline'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import SearchBar from '../../components/common/SearchBar'
import { useToast } from '../../hooks/useToast'
import { reportService } from '../../services/reportService'

/**
 * Chronological Activity Timeline of `audit_events`.
 */
function ActivityTimelinePage() {
  const { showApiError } = useToast()
  const [events, setEvents] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = await reportService.getAuditEvents()
        if (active) setEvents(data)
      } catch (err) {
        if (active) showApiError(err, 'Failed to load activity timeline')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [showApiError])

  const filtered = useMemo(() => {
    if (!search.trim()) return events
    const q = search.trim().toLowerCase()
    return events.filter((e) =>
      `${e.action} ${e.entity_type} ${e.description} ${e.actor_name || ''}`
        .toLowerCase()
        .includes(q),
    )
  }, [events, search])

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h1 className="h3 mb-1 fw-bold d-flex align-items-center gap-2">
            <Activity size={24} className="rl-text-accent" />
            <span>Audit & Activity Timeline</span>
          </h1>
          <p className="text-muted small mb-0">
            Chronological log of need verifications, allocations, dispatches, and delivery proofs.
          </p>
        </div>
        <div style={{ minWidth: 260 }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Filter action, entity, or actor..."
          />
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          {loading ? (
            <LoadingSpinner label="Loading timeline..." />
          ) : (
            <ActivityTimeline events={filtered} />
          )}
        </div>
      </div>
    </div>
  )
}

export default ActivityTimelinePage
