import { CheckCircle2, FileCheck2, Plus, Truck, XCircle } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import StatusBadge from '../../components/common/StatusBadge'
import { useToast } from '../../hooks/useToast'
import { coordinatorService } from '../../services/coordinatorService'
import { formatDateTime, formatNumber } from '../../utils/formatters'

/**
 * Coordinator Dispatch & Delivery Proof Verification screen.
 * Enforces: a need is fulfilled only when delivery proof is verified by a coordinator.
 */
function DispatchTrackingPage() {
  const [searchParams] = useSearchParams()
  const { showSuccess, showApiError } = useToast()

  const [dispatches, setDispatches] = useState([])
  const [allocations, setAllocations] = useState([])
  const [volunteers, setVolunteers] = useState([])
  const [loading, setLoading] = useState(true)

  const [form, setForm] = useState({
    allocation_id: searchParams.get('allocationId') || '',
    volunteer_id: '',
    assigned_quantity: '',
    planned_at: '',
    delivery_notes: '',
  })
  const [submitting, setSubmitting] = useState(false)

  const [proofTarget, setProofTarget] = useState(null)
  const [reviewerNotes, setReviewerNotes] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [now, setNow] = useState(() => Date.now())

  const reloadData = useCallback(() => {
    setLoading(true)
    setRefreshKey((k) => k + 1)
  }, [])

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [d, a, v] = await Promise.all([
          coordinatorService.getDispatches(),
          coordinatorService.getAllocations(),
          coordinatorService.getAvailableVolunteers(),
        ])
        if (!active) return
        setDispatches(d)
        setAllocations(a)
        setVolunteers(v)
        setNow(Date.now())
      } catch (err) {
        if (active) showApiError(err, 'Failed to load dispatch data')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [refreshKey, showApiError])

  const dispatchableAllocations = useMemo(
    () =>
      allocations.filter(
        (a) =>
          (a.status === 'approved' || a.status === 'allocated') &&
          (a.remaining_to_dispatch ?? 0) > 0,
      ),
    [allocations],
  )

  const availableVolunteers = useMemo(
    () => volunteers.filter((v) => v.availability_status === 'AVAILABLE'),
    [volunteers],
  )

  const selectedAlloc = useMemo(
    () =>
      dispatchableAllocations.find(
        (a) => String(a.allocation_id) === String(form.allocation_id),
      ) || null,
    [dispatchableAllocations, form.allocation_id],
  )

  const handleCreateDispatch = async (e) => {
    e.preventDefault()
    if (!form.allocation_id || !form.volunteer_id || !form.assigned_quantity) {
      showApiError({ message: 'Select an allocation, available volunteer, and quantity.' })
      return
    }
    setSubmitting(true)
    try {
      await coordinatorService.createDispatch(form)
      showSuccess('Volunteer dispatch task created.')
      setForm({
        allocation_id: '',
        volunteer_id: '',
        assigned_quantity: '',
        planned_at: '',
        delivery_notes: '',
      })
      reloadData()
    } catch (err) {
      showApiError(err, 'Failed to create dispatch')
    } finally {
      setSubmitting(false)
    }
  }

  const handleReviewProof = async (verification_status) => {
    if (!proofTarget?.proof) return
    try {
      await coordinatorService.reviewDeliveryProof(proofTarget.proof.proof_id, {
        verification_status,
        reviewer_notes: reviewerNotes,
      })
      showSuccess(
        verification_status === 'verified'
          ? 'Delivery proof verified. Associated allocation and need fulfilment updated.'
          : 'Delivery proof rejected.',
      )
      setProofTarget(null)
      setReviewerNotes('')
      reloadData()
    } catch (err) {
      showApiError(err, 'Proof review failed')
    }
  }

  if (loading) {
    return <div className="text-center py-5 text-muted">Loading dispatches...</div>
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="h3 mb-1 fw-bold">Dispatches & Delivery Proof Verification</h1>
        <p className="text-muted small mb-0">
          Assign volunteer dispatch tasks from approved allocations and review delivery proofs.
          Needs become <code>FULFILLED</code> only after proof verification.
        </p>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3 d-flex align-items-center gap-2">
          <Plus size={16} className="text-primary" />
          <h2 className="h6 mb-0 fw-semibold">Create Volunteer Dispatch Task</h2>
        </div>
        <div className="card-body">
          <form onSubmit={handleCreateDispatch}>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Allocation *</label>
                <select
                  className="form-select"
                  value={form.allocation_id}
                  onChange={(e) => {
                    const alloc = dispatchableAllocations.find(
                      (a) => String(a.allocation_id) === e.target.value,
                    )
                    setForm((p) => ({
                      ...p,
                      allocation_id: e.target.value,
                      assigned_quantity: alloc ? String(alloc.remaining_to_dispatch) : '',
                    }))
                  }}
                  required
                >
                  <option value="">Select allocation...</option>
                  {dispatchableAllocations.map((a) => (
                    <option key={a.allocation_id} value={a.allocation_id}>
                      #{a.allocation_id} {a.need_category} ({a.remaining_to_dispatch}{' '}
                      {a.need_unit} left)
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-3">
                <label className="form-label small fw-semibold">
                  Available Volunteer *
                </label>
                <select
                  className="form-select"
                  value={form.volunteer_id}
                  onChange={(e) => setForm((p) => ({ ...p, volunteer_id: e.target.value }))}
                  required
                >
                  <option value="">Select AVAILABLE volunteer...</option>
                  {availableVolunteers.map((v) => (
                    <option key={v.user_id} value={v.user_id}>
                      {v.full_name} ({v.city || 'Local'} • {v.skills || 'General'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-2">
                <label className="form-label small fw-semibold">Quantity *</label>
                <input
                  type="number"
                  min={1}
                  max={selectedAlloc?.remaining_to_dispatch || undefined}
                  className="form-control"
                  value={form.assigned_quantity}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, assigned_quantity: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="col-md-3">
                <label className="form-label small fw-semibold">Planned At</label>
                <input
                  type="datetime-local"
                  className="form-control"
                  value={form.planned_at}
                  onChange={(e) => setForm((p) => ({ ...p, planned_at: e.target.value }))}
                />
              </div>

              <div className="col-md-9">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Pickup / handoff instructions (non-sensitive location guidance)"
                  value={form.delivery_notes}
                  onChange={(e) => setForm((p) => ({ ...p, delivery_notes: e.target.value }))}
                />
              </div>
              <div className="col-md-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary btn-sm w-100 d-flex align-items-center justify-content-center gap-1"
                >
                  <Truck size={15} />
                  <span>{submitting ? 'Assigning...' : 'Assign Dispatch'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header py-3 d-flex justify-content-between align-items-center">
          <h2 className="h6 mb-0 fw-semibold">Volunteer Availability Roster</h2>
          <span className="badge text-bg-success">{availableVolunteers.length} AVAILABLE</span>
        </div>
        <div className="card-body p-0">
          {volunteers.length === 0 ? (
            <EmptyState title="No registered volunteers" />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 rl-table">
                <thead className="table-light">
                  <tr>
                    <th>Volunteer</th>
                    <th>City / State</th>
                    <th>Skills</th>
                    <th>Availability Schedule</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {volunteers.map((v) => (
                    <tr key={v.user_id}>
                      <td className="small">
                        <div className="fw-semibold">{v.full_name}</div>
                        <div className="text-muted">{v.phone_number}</div>
                      </td>
                      <td className="small">
                        {v.city || '—'}
                        {v.state ? `, ${v.state}` : ''}
                      </td>
                      <td className="small">{v.skills || '—'}</td>
                      <td className="small">{v.availability || '—'}</td>
                      <td>
                        <StatusBadge value={v.availability_status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {proofTarget && (
        <div className="card border-info shadow-sm">
          <div className="card-header py-3 d-flex justify-content-between align-items-center">
            <span className="fw-semibold">
              Review Delivery Proof #{proofTarget.proof.proof_id} (Dispatch #{proofTarget.dispatch_id})
            </span>
            <button
              type="button"
              className="btn-close btn-sm"
              onClick={() => setProofTarget(null)}
            />
          </div>
          <div className="card-body">
            <div className="row g-2 small mb-3">
              <div className="col-md-6">
                <strong>Proof URL:</strong>{' '}
                <a href={proofTarget.proof.proof_url} target="_blank" rel="noreferrer">
                  {proofTarget.proof.proof_url}
                </a>
              </div>
              <div className="col-md-3">
                <strong>Submitted:</strong> {formatDateTime(proofTarget.proof.submitted_at)}
              </div>
              <div className="col-md-3">
                <strong>Status:</strong>{' '}
                <StatusBadge value={proofTarget.proof.verification_status} />
              </div>
              <div className="col-12">
                <strong>Volunteer Notes:</strong> {proofTarget.delivery_notes || '—'}
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Reviewer Notes</label>
              <textarea
                rows={2}
                className="form-control"
                value={reviewerNotes}
                onChange={(e) => setReviewerNotes(e.target.value)}
                placeholder="Confirmation of signed receipt, quantity match, or rejection reason"
              />
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1"
                onClick={() => handleReviewProof('rejected')}
              >
                <XCircle size={15} />
                Reject Proof
              </button>
              <button
                type="button"
                className="btn btn-success btn-sm d-flex align-items-center gap-1"
                onClick={() => handleReviewProof('verified')}
              >
                <CheckCircle2 size={15} />
                Verify Delivery & Fulfil
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3">
          <h2 className="h6 mb-0 fw-semibold">Dispatch Tasks & Timestamps</h2>
        </div>
        <div className="card-body p-0">
          {dispatches.length === 0 ? (
            <EmptyState title="No dispatch tasks yet" />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 rl-table">
                <thead className="table-light">
                  <tr>
                    <th>Dispatch</th>
                    <th>Volunteer</th>
                    <th>Quantity</th>
                    <th>Timeline</th>
                    <th>Status</th>
                    <th>Delivery Proof</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {dispatches.map((d) => {
                    const isOverdue =
                      d.planned_at &&
                      new Date(d.planned_at).getTime() < now &&
                      !['delivered', 'cancelled', 'declined'].includes(d.status)
                    return (
                      <tr key={d.dispatch_id}>
                        <td>
                          <div className="fw-semibold">
                            #{d.dispatch_id} — {d.category}
                          </div>
                          <div className="small text-muted">
                            Alloc #{d.allocation_id} • {d.area}
                          </div>
                        </td>
                        <td className="small">
                          <div>{d.volunteer_name}</div>
                          <div className="text-muted">{d.volunteer_phone}</div>
                        </td>
                        <td className="small fw-semibold">
                          {formatNumber(d.assigned_quantity)} {d.unit}
                        </td>
                        <td className="small">
                          <div>
                            Planned: {formatDateTime(d.planned_at)}{' '}
                            {isOverdue && (
                              <span className="badge text-bg-danger ms-1">Overdue</span>
                            )}
                          </div>
                          {d.picked_up_at && (
                            <div className="text-muted">
                              Picked up: {formatDateTime(d.picked_up_at)}
                            </div>
                          )}
                          {d.delivered_at && (
                            <div className="text-success">
                              Delivered: {formatDateTime(d.delivered_at)}
                            </div>
                          )}
                        </td>
                        <td>
                          <StatusBadge value={d.status} />
                        </td>
                        <td className="small">
                          {d.proof ? (
                            <StatusBadge value={d.proof.verification_status} />
                          ) : (
                            <span className="text-muted">Not submitted</span>
                          )}
                        </td>
                        <td className="text-end">
                          {d.proof ? (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                              onClick={() => {
                                setProofTarget(d)
                                setReviewerNotes(d.proof.reviewer_notes || '')
                              }}
                            >
                              <FileCheck2 size={14} />
                              {d.proof.verification_status === 'pending'
                                ? 'Review Proof'
                                : 'View Proof'}
                            </button>
                          ) : (
                            <span className="small text-muted">—</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DispatchTrackingPage
