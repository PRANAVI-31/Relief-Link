import { CheckCircle, Copy, HelpCircle, Search, XCircle } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import DataTablePagination from '../../components/common/DataTablePagination'
import EmptyState from '../../components/common/EmptyState'
import StatusBadge from '../../components/common/StatusBadge'
import { PUBLIC_SUBMISSION_STATUSES, URGENCY_LEVELS } from '../../constants/enums'
import { usePagination } from '../../hooks/usePagination'
import { useToast } from '../../hooks/useToast'
import { coordinatorService } from '../../services/coordinatorService'
import { formatDateTime, formatNumber } from '../../utils/formatters'

/**
 * Coordinator intake triage for `public_need_submissions`.
 * Approving converts a submission into a verified `aid_needs` record without copying PII.
 */
function PublicSubmissionsPage() {
  const { showSuccess, showApiError } = useToast()
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [urgencyFilter, setUrgencyFilter] = useState('')

  const [selected, setSelected] = useState(null)
  const [reviewForm, setReviewForm] = useState({
    status: 'APPROVED',
    review_remarks: '',
    duplicate_of_submission_id: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const reloadSubmissions = useCallback(() => {
    setLoading(true)
    setRefreshKey((k) => k + 1)
  }, [])

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = await coordinatorService.getPublicSubmissions()
        if (active) setSubmissions(data)
      } catch (err) {
        if (active) showApiError(err, 'Failed to load public submissions')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [refreshKey, showApiError])

  const filtered = useMemo(() => {
    return submissions.filter((s) => {
      if (statusFilter && s.status !== statusFilter) return false
      if (urgencyFilter && s.urgency !== urgencyFilter) return false
      if (
        search.trim() &&
        !`${s.submission_id} ${s.submitter_name} ${s.category} ${s.area}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      ) {
        return false
      }
      return true
    })
  }, [submissions, statusFilter, urgencyFilter, search])

  const pagination = usePagination(filtered, 8)

  const openReview = (sub, defaultStatus = 'APPROVED') => {
    setSelected(sub)
    setReviewForm({
      status: defaultStatus,
      review_remarks: sub.review_remarks || '',
      duplicate_of_submission_id: sub.duplicate_of_submission_id || '',
    })
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!selected) return
    setSubmitting(true)
    try {
      const res = await coordinatorService.reviewPublicSubmission(
        selected.submission_id,
        reviewForm,
      )
      showSuccess(
        res?.createdNeed
          ? `Approved submission #${selected.submission_id} and created Aid Need #${res.createdNeed.need_id}.`
          : `Updated submission #${selected.submission_id} to ${reviewForm.status}.`,
      )
      setSelected(null)
      reloadSubmissions()
    } catch (err) {
      showApiError(err, 'Review Failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="h3 mb-1 fw-bold">Public Need Submissions Intake</h1>
        <p className="text-muted small mb-0">
          Review incoming community requests, screen duplicates, and
          approve verified needs without exposing submitter PII.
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
                  placeholder="Search by ID, area, category, or submitter..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    pagination.setPage(1)
                  }}
                />
              </div>
            </div>
            <div className="col-md-3">
              <select
                className="form-select form-select-sm"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  pagination.setPage(1)
                }}
              >
                <option value="">All Statuses</option>
                {PUBLIC_SUBMISSION_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <select
                className="form-select form-select-sm"
                value={urgencyFilter}
                onChange={(e) => {
                  setUrgencyFilter(e.target.value)
                  pagination.setPage(1)
                }}
              >
                <option value="">All Urgencies</option>
                {URGENCY_LEVELS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-4 text-muted">Loading submissions...</div>
          ) : pagination.paginatedItems.length === 0 ? (
            <EmptyState title="No matching public submissions" />
          ) : (
            <>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 rl-table">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Category & Qty</th>
                      <th>Area</th>
                      <th>Urgency</th>
                      <th>Contact (Restricted)</th>
                      <th>Status</th>
                      <th>Submitted</th>
                      <th className="text-end">Triage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagination.paginatedItems.map((s) => (
                      <tr key={s.submission_id}>
                        <td className="fw-semibold">#{s.submission_id}</td>
                        <td>
                          <div className="fw-medium">{s.category}</div>
                          <div className="small text-muted">
                            {formatNumber(s.quantity)} {s.unit}
                            {s.people_affected ? ` • ${s.people_affected} people` : ''}
                          </div>
                        </td>
                        <td className="small">{s.area}</td>
                        <td>
                          <StatusBadge value={s.urgency} />
                        </td>
                        <td className="small">
                          <div>{s.submitter_name}</div>
                          <div className="text-muted">{s.contact_number}</div>
                        </td>
                        <td>
                          <StatusBadge value={s.status} />
                          {s.duplicate_of_submission_id && (
                            <div className="small text-muted">
                              Dup of #{s.duplicate_of_submission_id}
                            </div>
                          )}
                        </td>
                        <td className="small">{formatDateTime(s.created_at)}</td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <button
                              type="button"
                              className="btn btn-outline-success"
                              title="Approve & Convert to Need"
                              disabled={s.status === 'APPROVED'}
                              onClick={() => openReview(s, 'APPROVED')}
                            >
                              <CheckCircle size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-secondary"
                              title="Mark Duplicate"
                              disabled={s.status === 'APPROVED'}
                              onClick={() => openReview(s, 'DUPLICATE')}
                            >
                              <Copy size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-warning"
                              title="Needs Clarification"
                              disabled={s.status === 'APPROVED'}
                              onClick={() => openReview(s, 'NEEDS_CLARIFICATION')}
                            >
                              <HelpCircle size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-danger"
                              title="Reject"
                              disabled={s.status === 'APPROVED'}
                              onClick={() => openReview(s, 'REJECTED')}
                            >
                              <XCircle size={14} />
                            </button>
                          </div>
                        </td>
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

      {selected && (
        <div className="card border-primary shadow-sm">
          <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
            <span className="fw-semibold">
              Review Submission #{selected.submission_id} — {selected.category}
            </span>
            <button
              type="button"
              className="btn-close btn-close-white btn-sm"
              onClick={() => setSelected(null)}
            />
          </div>
          <div className="card-body">
            <div className="row g-3 mb-3 small bg-light p-3 rounded-3">
              <div className="col-md-4">
                <strong>Submitter:</strong> {selected.submitter_name} ({selected.contact_number})
              </div>
              <div className="col-md-4">
                <strong>Area:</strong> {selected.area}
              </div>
              <div className="col-md-4">
                <strong>Quantity:</strong> {selected.quantity} {selected.unit}
              </div>
              <div className="col-12">
                <strong>Description:</strong> {selected.description || '—'}
              </div>
            </div>

            <form onSubmit={handleReviewSubmit}>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Decision</label>
                  <select
                    className="form-select"
                    value={reviewForm.status}
                    onChange={(e) =>
                      setReviewForm((prev) => ({ ...prev, status: e.target.value }))
                    }
                  >
                    <option value="APPROVED">APPROVED (Create Verified Need)</option>
                    <option value="NEEDS_CLARIFICATION">NEEDS_CLARIFICATION</option>
                    <option value="DUPLICATE">DUPLICATE</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>

                {reviewForm.status === 'DUPLICATE' && (
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">
                      Duplicate of Submission ID *
                    </label>
                    <select
                      className="form-select"
                      required
                      value={reviewForm.duplicate_of_submission_id}
                      onChange={(e) =>
                        setReviewForm((prev) => ({
                          ...prev,
                          duplicate_of_submission_id: e.target.value,
                        }))
                      }
                    >
                      <option value="">Select original submission...</option>
                      {submissions
                        .filter((other) => other.submission_id !== selected.submission_id)
                        .map((other) => (
                          <option key={other.submission_id} value={other.submission_id}>
                            #{other.submission_id} — {other.category} ({other.area})
                          </option>
                        ))}
                    </select>
                  </div>
                )}

                <div className="col-md-8">
                  <label className="form-label small fw-semibold">Review Remarks</label>
                  <input
                    type="text"
                    className="form-control"
                    value={reviewForm.review_remarks}
                    onChange={(e) =>
                      setReviewForm((prev) => ({ ...prev, review_remarks: e.target.value }))
                    }
                    placeholder="Verification notes or clarification request..."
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
                  {submitting ? 'Saving...' : 'Confirm Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default PublicSubmissionsPage
