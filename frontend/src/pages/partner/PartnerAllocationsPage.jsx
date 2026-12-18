import { History } from 'lucide-react'
import { useEffect, useState } from 'react'
import EmptyState from '../../components/common/EmptyState'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import StatusBadge from '../../components/common/StatusBadge'
import { useToast } from '../../hooks/useToast'
import { partnerService } from '../../services/partnerService'
import { formatDateTime, formatNumber } from '../../utils/formatters'

/**
 * Partner Allocation History across all published offers.
 */
function PartnerAllocationsPage() {
  const { showApiError } = useToast()
  const [loading, setLoading] = useState(true)
  const [allocations, setAllocations] = useState([])

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const list = await partnerService.getMyAllocations()
        if (active) setAllocations(list)
      } catch (err) {
        if (active) showApiError(err, 'Failed to load allocation history')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [showApiError])

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="h3 mb-1 fw-bold d-flex align-items-center gap-2">
          <History size={24} className="rl-text-accent" />
          <span>Allocation History</span>
        </h1>
        <p className="text-muted small mb-0">
          Track coordinator allocations reserved against your published resource offers.
        </p>
      </div>

      <div className="card">
        <div className="card-body p-0">
          {loading ? (
            <LoadingSpinner label="Loading allocation history..." />
          ) : allocations.length === 0 ? (
            <EmptyState title="No allocations recorded against your offers yet" />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 rl-table">
                <thead className="table-light">
                  <tr>
                    <th>Allocation ID</th>
                    <th>Offer</th>
                    <th>Need & Area</th>
                    <th>Allocated Qty</th>
                    <th>Dispatched</th>
                    <th>Status</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {allocations.map((a) => (
                    <tr key={a.allocation_id}>
                      <td className="fw-semibold">#{a.allocation_id}</td>
                      <td className="small">Offer #{a.offer_id}</td>
                      <td className="small">
                        <div className="fw-medium">
                          Need #{a.need_id} — {a.need_category}
                        </div>
                        <div className="text-muted">{a.need_area}</div>
                      </td>
                      <td className="small fw-semibold">
                        {formatNumber(a.allocated_quantity)} {a.need_unit}
                      </td>
                      <td className="small">
                        {formatNumber(a.dispatched_quantity)} / {formatNumber(a.allocated_quantity)}
                      </td>
                      <td>
                        <StatusBadge value={a.status} />
                      </td>
                      <td className="small">{formatDateTime(a.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PartnerAllocationsPage
