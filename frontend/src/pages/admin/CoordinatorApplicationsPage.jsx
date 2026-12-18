import { Check, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../../components/common/EmptyState'
import StatusBadge from '../../components/common/StatusBadge'
import { useToast } from '../../hooks/useToast'
import { adminService } from '../../services/adminService'
import { formatDateTime } from '../../utils/formatters'

/**
 * Admin review queue for `coordinator_applications`.
 */
function CoordinatorApplicationsPage() {
  const { showSuccess, showApiError } = useToast()
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [remarksMap, setRemarksMap] = useState({})
  const [refreshKey, setRefreshKey] = useState(0)

  const reloadApps = useCallback(() => {
    setLoading(true)
    setRefreshKey((k) => k + 1)
  }, [])

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = await adminService.getCoordinatorApplications()
        if (active) setApps(data)
      } catch (err) {
        if (active) showApiError(err, 'Failed to load coordinator applications')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [refreshKey, showApiError])

  const handleReview = async (applicationId, verification_status) => {
    try {
      await adminService.reviewCoordinatorApplication(applicationId, {
        verification_status,
        review_remarks: remarksMap[applicationId] || '',
      })
      showSuccess(`Coordinator application #${applicationId} marked ${verification_status}.`)
      reloadApps()
    } catch (err) {
      showApiError(err, 'Review failed')
    }
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="h3 mb-1 fw-bold">Coordinator Applications</h1>
        <p className="text-muted small mb-0">
          Approve or reject field coordinator applications.
        </p>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-4 text-muted">Loading applications...</div>
          ) : apps.length === 0 ? (
            <EmptyState title="No coordinator applications found" />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 rl-table">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Applicant</th>
                    <th>Organization & Area</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th>Remarks</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {apps.map((a) => (
                    <tr key={a.application_id}>
                      <td className="fw-semibold">#{a.application_id}</td>
                      <td className="small">
                        <div className="fw-medium">{a.full_name}</div>
                        <div className="text-muted">{a.email}</div>
                      </td>
                      <td className="small">
                        <div>{a.profile?.organization_name || '—'}</div>
                        <div className="text-muted">{a.profile?.service_area || '—'}</div>
                      </td>
                      <td>
                        <StatusBadge value={a.verification_status} />
                      </td>
                      <td className="small">{formatDateTime(a.submitted_at)}</td>
                      <td style={{ minWidth: 200 }}>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Review remarks..."
                          value={remarksMap[a.application_id] ?? (a.review_remarks || '')}
                          onChange={(e) =>
                            setRemarksMap((p) => ({ ...p, [a.application_id]: e.target.value }))
                          }
                        />
                      </td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success"
                            disabled={a.verification_status === 'APPROVED'}
                            onClick={() => handleReview(a.application_id, 'APPROVED')}
                          >
                            <Check size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            disabled={a.verification_status === 'REJECTED'}
                            onClick={() => handleReview(a.application_id, 'REJECTED')}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </td>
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

export default CoordinatorApplicationsPage
