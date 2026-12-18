import { ClipboardCheck, Eye } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../../components/common/EmptyState'
import StatusBadge from '../../components/common/StatusBadge'
import { PARTNER_REVIEW_ACTIONS, PARTNER_VERIFICATION_STATUSES } from '../../constants/enums'
import { useToast } from '../../hooks/useToast'
import { adminService } from '../../services/adminService'
import { formatDate, formatDateTime, formatEnumLabel } from '../../utils/formatters'

/**
 * Admin Partner Verification Queue (`partner_organizations`, `partner_documents`, `partner_verification_reviews`).
 */
function PartnerVerificationPage() {
  const { showSuccess, showApiError } = useToast()
  const [partners, setPartners] = useState([])
  const [statusFilter, setStatusFilter] = useState('')
  const [selected, setSelected] = useState(null)
  const [reviewAction, setReviewAction] = useState('APPROVE')
  const [reviewRemarks, setReviewRemarks] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const reloadPartners = useCallback(() => {
    setLoading(true)
    setRefreshKey((k) => k + 1)
  }, [])

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = await adminService.getAllPartners()
        if (active) setPartners(data)
      } catch (err) {
        if (active) showApiError(err, 'Failed to load partner organizations')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [refreshKey, showApiError])

  const filtered = partners.filter((p) =>
    statusFilter ? p.verification_status === statusFilter : true,
  )

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!selected) return
    setSubmitting(true)
    try {
      await adminService.reviewPartner(selected.partner_id, {
        review_action: reviewAction,
        review_remarks: reviewRemarks,
      })
      showSuccess(`Partner #${selected.partner_id} reviewed (${reviewAction}).`)
      setSelected(null)
      setReviewRemarks('')
      reloadPartners()
    } catch (err) {
      showApiError(err, 'Partner review failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h1 className="h3 mb-1 fw-bold">Partner Verification Queue</h1>
          <p className="text-muted small mb-0">
            Inspect partner credentials and supporting documents before allowing offer publication.
          </p>
        </div>
        <select
          className="form-select form-select-sm w-auto"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Verification Statuses</option>
          {PARTNER_VERIFICATION_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {selected && (
        <div className="card border-primary shadow-sm">
          <div className="card-header bg-primary text-white py-3 d-flex justify-content-between align-items-center">
            <span className="fw-semibold">
              Review Partner: {selected.organization_name} ({selected.application_number})
            </span>
            <button
              type="button"
              className="btn-close btn-close-white btn-sm"
              onClick={() => setSelected(null)}
            />
          </div>
          <div className="card-body">
            <div className="row g-3 small bg-light p-3 rounded-3 mb-3">
              <div className="col-md-4">
                <strong>Type:</strong> {selected.organization_type}
              </div>
              <div className="col-md-4">
                <strong>Contact:</strong> {selected.contact_person_name} ({selected.contact_phone})
              </div>
              <div className="col-md-4">
                <strong>Email:</strong> {selected.contact_email}
              </div>
              <div className="col-md-4">
                <strong>Reg #:</strong> {selected.registration_number || '—'} (
                {selected.registration_authority || '—'})
              </div>
              <div className="col-md-4">
                <strong>Validity:</strong> {formatDate(selected.registration_date)} –{' '}
                {formatDate(selected.registration_expiry_date)}
              </div>
              <div className="col-md-4">
                <strong>Service Area:</strong> {selected.service_area}
              </div>
              <div className="col-12">
                <strong>Address:</strong> {selected.address_line}, {selected.city},{' '}
                {selected.state} - {selected.pincode}
              </div>
            </div>

            <div className="mb-3">
              <div className="small fw-bold mb-1">Attached Documents</div>
              {selected.documents?.length ? (
                <ul className="list-group list-group-flush small">
                  {selected.documents.map((d) => (
                    <li key={d.document_id} className="list-group-item px-0">
                      <strong>{d.document_name}</strong> ({formatEnumLabel(d.document_type)}) —{' '}
                      <code>{d.file_path}</code>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-muted small">No documents attached.</div>
              )}
            </div>

            <form onSubmit={handleReviewSubmit}>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Review Action *</label>
                  <select
                    className="form-select"
                    value={reviewAction}
                    onChange={(e) => setReviewAction(e.target.value)}
                  >
                    {PARTNER_REVIEW_ACTIONS.map((act) => (
                      <option key={act} value={act}>
                        {act}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-8">
                  <label className="form-label small fw-semibold">Review Remarks</label>
                  <input
                    type="text"
                    className="form-control"
                    value={reviewRemarks}
                    onChange={(e) => setReviewRemarks(e.target.value)}
                    placeholder="Verification rationale or required correction details"
                  />
                </div>
              </div>
              <div className="d-flex justify-content-end gap-2 mt-3">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setSelected(null)}
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn btn-primary btn-sm">
                  <ClipboardCheck size={14} className="me-1" />
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-4 text-muted">Loading partners...</div>
          ) : filtered.length === 0 ? (
            <EmptyState title="No partner applications found" />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 rl-table">
                <thead className="table-light">
                  <tr>
                    <th>Application</th>
                    <th>Organization</th>
                    <th>Contact</th>
                    <th>Service Area</th>
                    <th>Docs</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th className="text-end">Review</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.partner_id}>
                      <td className="small fw-semibold">{p.application_number}</td>
                      <td>
                        <div className="fw-medium">{p.organization_name}</div>
                        <div className="small text-muted">{p.organization_type}</div>
                      </td>
                      <td className="small">
                        <div>{p.contact_person_name}</div>
                        <div className="text-muted">{p.contact_email}</div>
                      </td>
                      <td className="small">{p.service_area}</td>
                      <td className="small">{p.documents?.length || 0}</td>
                      <td>
                        <StatusBadge value={p.verification_status} />
                      </td>
                      <td className="small">{formatDateTime(p.submitted_at || p.created_at)}</td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                          onClick={() => {
                            setSelected(p)
                            setReviewAction('APPROVE')
                            setReviewRemarks('')
                          }}
                        >
                          <Eye size={14} />
                          Inspect
                        </button>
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

export default PartnerVerificationPage
