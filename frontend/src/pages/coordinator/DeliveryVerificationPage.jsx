import { CheckCircle2, FileCheck2, XCircle } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import EmptyState from '../../components/common/EmptyState'
import FilterDropdown from '../../components/common/FilterDropdown'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import StatusBadge from '../../components/common/StatusBadge'
import { DELIVERY_PROOF_STATUSES } from '../../constants/enums'
import { useToast } from '../../hooks/useToast'
import { dispatchService } from '../../services/dispatchService'
import { formatDateTime, formatNumber } from '../../utils/formatters'

/**
 * Dedicated Delivery Proof Verification Queue (`delivery_proof`).
 * Enforces: a need is marked FULFILLED only after authorized coordinator proof verification.
 */
function DeliveryVerificationPage() {
  const { showSuccess, showApiError } = useToast()
  const [dispatches, setDispatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [selected, setSelected] = useState(null)
  const [reviewerNotes, setReviewerNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const reload = useCallback(() => {
    setLoading(true)
    setRefreshKey((k) => k + 1)
  }, [])

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const list = await dispatchService.getDispatches()
        if (active) setDispatches(list.filter((d) => Boolean(d.proof)))
      } catch (err) {
        if (active) showApiError(err, 'Failed to load delivery proofs')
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
    return dispatches.filter((d) =>
      statusFilter ? d.proof?.verification_status === statusFilter : true,
    )
  }, [dispatches, statusFilter])

  const handleReview = async (verification_status) => {
    if (!selected?.proof) return
    setSubmitting(true)
    try {
      await dispatchService.reviewDeliveryProof(selected.proof.proof_id, {
        verification_status,
        reviewer_notes: reviewerNotes,
      })
      showSuccess(
        verification_status === 'verified'
          ? 'Delivery proof verified. Allocation completed and need fulfilment updated.'
          : 'Delivery proof rejected.',
      )
      setSelected(null)
      setReviewerNotes('')
      reload()
    } catch (err) {
      showApiError(err, 'Failed to review delivery proof')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h1 className="h3 mb-1 fw-bold d-flex align-items-center gap-2">
            <FileCheck2 size={24} className="rl-text-accent" />
            <span>Delivery Proof Verification</span>
          </h1>
          <p className="text-muted small mb-0">
            Review volunteer delivery confirmations. Needs become{' '}
            <code>FULFILLED</code> only after verification.
          </p>
        </div>
        <FilterDropdown
          className="w-auto"
          value={statusFilter}
          onChange={setStatusFilter}
          options={DELIVERY_PROOF_STATUSES}
          allLabel="All Proof Statuses"
        />
      </div>

      {selected && (
        <div className="card border-info shadow-sm">
          <div className="card-header py-3 d-flex justify-content-between align-items-center">
            <span className="fw-semibold">
              Review Proof #{selected.proof.proof_id} — Dispatch #{selected.dispatch_id}
            </span>
            <button
              type="button"
              className="btn-close btn-sm"
              onClick={() => setSelected(null)}
            />
          </div>
          <div className="card-body">
            <div className="row g-3 small bg-light p-3 rounded-3 mb-3">
              <div className="col-md-4">
                <strong>Category:</strong> {selected.category} ({formatNumber(selected.assigned_quantity)}{' '}
                {selected.unit})
              </div>
              <div className="col-md-4">
                <strong>Volunteer:</strong> {selected.volunteer_name}
              </div>
              <div className="col-md-4">
                <strong>Submitted At:</strong> {formatDateTime(selected.proof.submitted_at)}
              </div>
              <div className="col-12">
                <strong>Proof URL:</strong>{' '}
                <a href={selected.proof.proof_url} target="_blank" rel="noreferrer">
                  {selected.proof.proof_url}
                </a>
              </div>
              <div className="col-12">
                <strong>Delivery Notes:</strong> {selected.delivery_notes || '—'}
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Reviewer Notes</label>
              <textarea
                rows={2}
                className="form-control"
                value={reviewerNotes}
                onChange={(e) => setReviewerNotes(e.target.value)}
                placeholder="Confirm receipt verification or explain rejection reason..."
              />
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                disabled={submitting}
                className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1"
                onClick={() => handleReview('rejected')}
              >
                <XCircle size={15} />
                Reject Proof
              </button>
              <button
                type="button"
                disabled={submitting}
                className="btn btn-success btn-sm d-flex align-items-center gap-1"
                onClick={() => handleReview('verified')}
              >
                <CheckCircle2 size={15} />
                Verify & Fulfil
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-body p-0">
          {loading ? (
            <LoadingSpinner label="Loading delivery proofs..." />
          ) : filtered.length === 0 ? (
            <EmptyState title="No delivery proofs submitted yet" />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 rl-table">
                <thead className="table-light">
                  <tr>
                    <th>Proof</th>
                    <th>Dispatch & Category</th>
                    <th>Volunteer</th>
                    <th>Submitted</th>
                    <th>Verification</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((d) => (
                    <tr key={d.proof.proof_id}>
                      <td className="fw-semibold">#{d.proof.proof_id}</td>
                      <td>
                        <div className="fw-medium">
                          Dispatch #{d.dispatch_id} — {d.category}
                        </div>
                        <div className="small text-muted">
                          {formatNumber(d.assigned_quantity)} {d.unit} • {d.area}
                        </div>
                      </td>
                      <td className="small">{d.volunteer_name}</td>
                      <td className="small">{formatDateTime(d.proof.submitted_at)}</td>
                      <td>
                        <StatusBadge value={d.proof.verification_status} />
                      </td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => {
                            setSelected(d)
                            setReviewerNotes(d.proof.reviewer_notes || '')
                          }}
                        >
                          {d.proof.verification_status === 'pending' ? 'Review Proof' : 'Inspect'}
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

export default DeliveryVerificationPage
