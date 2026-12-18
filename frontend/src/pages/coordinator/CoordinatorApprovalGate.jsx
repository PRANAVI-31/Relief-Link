import { Clock, ShieldAlert } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import StatusBadge from '../../components/common/StatusBadge'
import { coordinatorService } from '../../services/coordinatorService'
import { formatDateTime } from '../../utils/formatters'

/**
 * Blocks unapproved coordinators (`PENDING` or `REJECTED` in `coordinator_applications`)
 * from accessing operational coordinator features.
 */
function CoordinatorApprovalGate() {
  const [loading, setLoading] = useState(true)
  const [application, setApplication] = useState(null)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const res = await coordinatorService.getMyProfile()
        if (active) setApplication(res?.application || null)
      } catch {
        if (active) setApplication(null)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return <LoadingSpinner label="Checking coordinator verification status..." />
  }

  if (application && application.verification_status !== 'APPROVED') {
    const isRejected = application.verification_status === 'REJECTED'
    return (
      <div className="row justify-content-center py-4">
        <div className="col-lg-7">
          <div className="card p-4 text-center">
            <div className="mb-3">
              {isRejected ? (
                <ShieldAlert size={42} className="text-danger" />
              ) : (
                <Clock size={42} className="text-warning" />
              )}
            </div>
            <h1 className="h4 fw-bold text-white mb-2">
              {isRejected
                ? 'Coordinator Application Rejected'
                : 'Coordinator Application Pending Approval'}
            </h1>
            <div className="mb-3">
              <StatusBadge value={application.verification_status} />
            </div>
            <p className="text-muted small mb-3">
              {isRejected
                ? 'Your coordinator application was rejected by an administrator. Operational features are disabled.'
                : 'Your coordinator account is awaiting administrator verification. Operational features (needs, allocations, dispatches, and delivery verification) will unlock once approved.'}
            </p>
            {application.review_remarks && (
              <div className="alert alert-secondary small text-start">
                <strong>Admin Remarks:</strong> {application.review_remarks}
              </div>
            )}
            <div className="small text-muted mb-3">
              Submitted: {formatDateTime(application.submitted_at)}
            </div>
            <div>
              <Link to="/coordinator/profile" className="btn btn-primary btn-sm">
                View / Update Coordinator Profile
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return <Outlet />
}

export default CoordinatorApprovalGate
