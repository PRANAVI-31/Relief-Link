import { Check, PackageCheck, Send, Truck, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import StatusBadge from '../../components/common/StatusBadge'
import { useToast } from '../../hooks/useToast'
import { volunteerService } from '../../services/volunteerService'
import { formatDateTime, formatNumber } from '../../utils/formatters'

/**
 * Volunteer dispatch task workflow: accept/decline, pickup, delivery, and delivery_proof submission.
 */
function VolunteerTasksPage() {
  const { showSuccess, showApiError } = useToast()
  const [tasks, setTasks] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const [proofTask, setProofTask] = useState(null)
  const [proofUrl, setProofUrl] = useState('')
  const [deliveryNotes, setDeliveryNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const reloadData = useCallback(() => {
    setLoading(true)
    setRefreshKey((k) => k + 1)
  }, [])

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [t, p] = await Promise.all([
          volunteerService.getMyTasks(),
          volunteerService.getMyProfile().catch(() => null),
        ])
        if (!active) return
        setTasks(t)
        setProfile(p)
      } catch (err) {
        if (active) showApiError(err, 'Failed to load volunteer tasks')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [refreshKey, showApiError])

  const handleStatusUpdate = async (dispatchId, status) => {
    try {
      await volunteerService.updateTaskStatus(dispatchId, { status })
      showSuccess(`Dispatch #${dispatchId} marked ${status}.`)
      reloadData()
    } catch (err) {
      showApiError(err, 'Status update failed')
    }
  }

  const handleProofSubmit = async (e) => {
    e.preventDefault()
    if (!proofTask) return
    setSubmitting(true)
    try {
      await volunteerService.confirmDelivery(proofTask.dispatch_id, {
        proof_url: proofUrl,
        delivery_notes: deliveryNotes,
      })
      showSuccess(`Delivery proof submitted for Dispatch #${proofTask.dispatch_id}.`)
      setProofTask(null)
      setProofUrl('')
      setDeliveryNotes('')
      reloadData()
    } catch (err) {
      showApiError(err, 'Proof submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="text-center py-5 text-muted">Loading assigned tasks...</div>
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h1 className="h3 mb-1 fw-bold">Volunteer Assigned Dispatches</h1>
          <p className="text-muted small mb-0">
            Accept dispatch tasks, record pickup/delivery progress, and submit proof URLs.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="small text-muted">Availability:</span>
          <StatusBadge value={profile?.availability_status || 'UNAVAILABLE'} />
          <Link to="/volunteer/profile" className="btn btn-outline-primary btn-sm">
            Update Profile
          </Link>
        </div>
      </div>

      {proofTask && (
        <div className="card border-success shadow-sm">
          <div className="card-header bg-success-subtle py-3 d-flex justify-content-between align-items-center">
            <span className="fw-semibold">
              Confirm Delivery & Submit Proof — Dispatch #{proofTask.dispatch_id}
            </span>
            <button
              type="button"
              className="btn-close btn-sm"
              onClick={() => setProofTask(null)}
            />
          </div>
          <div className="card-body">
            <form onSubmit={handleProofSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">
                    Delivery Proof URL *
                  </label>
                  <input
                    type="url"
                    required
                    maxLength={2048}
                    className="form-control"
                    placeholder="https://storage.example.org/proofs/receipt.jpg"
                    value={proofUrl}
                    onChange={(e) => setProofUrl(e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Delivery Notes</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Recipient acknowledgement or drop-off notes"
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                  />
                </div>
              </div>
              <div className="d-flex justify-content-end gap-2 mt-3">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setProofTask(null)}
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn btn-success btn-sm">
                  <Send size={14} className="me-1" />
                  {submitting ? 'Submitting...' : 'Submit Proof'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <EmptyState
            title="No dispatch tasks assigned"
            description="Ensure your volunteer availability_status is AVAILABLE so coordinators can assign tasks."
          />
        </div>
      ) : (
        <div className="row g-3">
          {tasks.map((t) => (
            <div className="col-lg-6" key={t.dispatch_id}>
              <div className="card border-0 shadow-sm h-100">
                <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-2">
                    <Truck size={17} className="text-primary" />
                    <span className="fw-semibold">
                      Dispatch #{t.dispatch_id} — {t.category}
                    </span>
                  </div>
                  <StatusBadge value={t.status} />
                </div>
                <div className="card-body small d-flex flex-column gap-2">
                  <div>
                    <strong>Quantity:</strong> {formatNumber(t.assigned_quantity)} {t.unit}
                  </div>
                  <div>
                    <strong>Pickup Partner / Area:</strong> {t.partner_name} ({t.pickup_area})
                  </div>
                  <div>
                    <strong>Delivery Area:</strong> {t.area}
                  </div>
                  <div>
                    <strong>Planned At:</strong> {formatDateTime(t.planned_at)}
                  </div>
                  {t.delivery_notes && (
                    <div className="bg-light p-2 rounded">
                      <strong>Notes:</strong> {t.delivery_notes}
                    </div>
                  )}

                  {t.proof && (
                    <div className="border rounded p-2 d-flex justify-content-between align-items-center">
                      <span>
                        Proof submitted ({formatDateTime(t.proof.submitted_at)})
                      </span>
                      <StatusBadge value={t.proof.verification_status} />
                    </div>
                  )}
                </div>
                <div className="card-footer bg-white border-top d-flex flex-wrap gap-2 justify-content-end">
                  {t.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1"
                        onClick={() => handleStatusUpdate(t.dispatch_id, 'declined')}
                      >
                        <X size={14} /> Decline
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-success d-flex align-items-center gap-1"
                        onClick={() => handleStatusUpdate(t.dispatch_id, 'accepted')}
                      >
                        <Check size={14} /> Accept Task
                      </button>
                    </>
                  )}
                  {t.status === 'accepted' && (
                    <button
                      type="button"
                      className="btn btn-sm btn-primary d-flex align-items-center gap-1"
                      onClick={() => handleStatusUpdate(t.dispatch_id, 'picked_up')}
                    >
                      <PackageCheck size={14} /> Mark Picked Up
                    </button>
                  )}
                  {(t.status === 'picked_up' || t.status === 'delivered') &&
                    t.proof?.verification_status !== 'verified' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-success d-flex align-items-center gap-1"
                        onClick={() => {
                          setProofTask(t)
                          setProofUrl(t.proof?.proof_url || '')
                          setDeliveryNotes(t.delivery_notes || '')
                        }}
                      >
                        <Send size={14} /> {t.proof ? 'Update Proof' : 'Confirm Delivery & Proof'}
                      </button>
                    )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default VolunteerTasksPage
