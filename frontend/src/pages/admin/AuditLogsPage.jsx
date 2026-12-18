import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import DataTablePagination from '../../components/common/DataTablePagination'
import EmptyState from '../../components/common/EmptyState'
import StatusBadge from '../../components/common/StatusBadge'
import { usePagination } from '../../hooks/usePagination'
import { useToast } from '../../hooks/useToast'
import { adminService } from '../../services/adminService'
import { formatDateTime } from '../../utils/formatters'

/**
 * Searchable Admin view of immutable `audit_events`.
 */
function AuditLogsPage() {
  const { showApiError } = useToast()
  const [events, setEvents] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = await adminService.getAuditEvents()
        if (active) setEvents(data)
      } catch (err) {
        if (active) showApiError(err, 'Failed to load audit events')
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

  const pagination = usePagination(filtered, 12)

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="h3 mb-1 fw-bold">System Audit Events</h1>
        <p className="text-muted small mb-0">
          Immutable, attributable history of verifications, allocations, dispatches, and reviews.
        </p>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="row g-2 mb-3">
            <div className="col-md-5">
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-white">
                  <Search size={14} />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Filter by actor, action, entity, or description..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    pagination.setPage(1)
                  }}
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-4 text-muted">Loading audit events...</div>
          ) : pagination.paginatedItems.length === 0 ? (
            <EmptyState title="No audit events found" />
          ) : (
            <>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 rl-table">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Actor</th>
                      <th>Action</th>
                      <th>Entity</th>
                      <th>Description</th>
                      <th>IP</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagination.paginatedItems.map((e) => (
                      <tr key={e.audit_id}>
                        <td className="small fw-semibold">#{e.audit_id}</td>
                        <td className="small">
                          <div>{e.actor_name || `User #${e.actor_id}`}</div>
                          {e.actor_role && <StatusBadge value={e.actor_role} />}
                        </td>
                        <td>
                          <code className="small">{e.action}</code>
                        </td>
                        <td className="small">
                          {e.entity_type} {e.entity_id ? `#${e.entity_id}` : ''}
                        </td>
                        <td className="small">{e.description}</td>
                        <td className="small text-muted">{e.ip_address || '—'}</td>
                        <td className="small">{formatDateTime(e.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <DataTablePagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                totalItems={pagination.totalItems}
                onPageChange={pagination.setPage}
              />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default AuditLogsPage
