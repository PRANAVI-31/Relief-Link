import { ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import StatusBadge from '../../components/common/StatusBadge'
import { useToast } from '../../hooks/useToast'
import { partnerService } from '../../services/partnerService'
import { formatDateTime } from '../../utils/formatters'

/**
 * Dedicated Partner Verification Status & Review History page.
 */
function PartnerVerificationStatusPage() {
  const { showApiError } = useToast()
  const [loading, setLoading] = useState(true)
  const [org, setOrg] = useState(null)
  const [reviews, setReviews] = useState([])

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const res = await partnerService.getMyPartnerProfile()
        if (!active) return
        setOrg(res.organization)
        setReviews(res.reviews || [])
      } catch (err) {
        if (active) showApiError(err, 'Failed to load verification status')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [showApiError])

  if (loading) return <LoadingSpinner label="Checking verification status..." />

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="h3 mb-1 fw-bold d-flex align-items-center gap-2">
          <ShieldCheck size={24} className="rl-text-accent" />
          <span>Verification Status</span>
        </h1>
        <p className="text-muted small mb-0">
          Track administrator review decisions for your organization.
        </p>
      </div>

      {!org ? (
        <div className="card p-4">
          <EmptyState
            title="No organization registered yet"
            description="Submit your organization profile and supporting documents to initiate verification."
            action={
              <Link to="/partner/organization" className="btn btn-primary btn-sm">
                Register Organization
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <div className="card p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div>
                <div className="text-muted small">Application Number</div>
                <div className="h5 fw-bold mb-1">{org.application_number}</div>
                <div className="small text-muted">{org.organization_name}</div>
              </div>
              <div className="text-end">
                <div className="mb-1">
                  <StatusBadge value={org.verification_status} />
                </div>
                <div className="small text-muted">
                  Submitted: {formatDateTime(org.submitted_at || org.created_at)}
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header py-3">
              <h2 className="h6 mb-0 fw-semibold">Admin Review History</h2>
            </div>
            <div className="card-body">
              {reviews.length === 0 ? (
                <EmptyState title="Awaiting initial administrator review" />
              ) : (
                <div className="d-flex flex-column gap-3 small">
                  {reviews.map((r) => (
                    <div key={r.review_id} className="border rounded-3 p-3 bg-light">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <div className="d-flex align-items-center gap-2">
                          <StatusBadge value={r.previous_status} />
                          <span>→</span>
                          <StatusBadge value={r.new_status} />
                        </div>
                        <span className="text-muted">{formatDateTime(r.reviewed_at)}</span>
                      </div>
                      <div className="fw-semibold">Action: {r.review_action}</div>
                      <div className="text-muted mt-1">{r.review_remarks || 'No remarks'}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default PartnerVerificationStatusPage
