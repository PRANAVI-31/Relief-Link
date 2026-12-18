import { Send } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../../components/common/EmptyState'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import StatusBadge from '../../components/common/StatusBadge'
import { useToast } from '../../hooks/useToast'
import { volunteerService } from '../../services/volunteerService'
import { formatDateTime, formatNumber } from '../../utils/formatters'

/**
 * Volunteer Delivery Updates & Proof Submissions (`delivery_proof`).
 */
function VolunteerDeliveriesPage() {
  const { showSuccess, showApiError } = useToast()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedTask, setSelectedTask] = useState(null)
  const [proofUrl, setProofUrl] = useState('')
  const [deliveryNotes, setDeliveryNotes] = useState('')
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
        const list = await volunteerService.getMyTasks()
        if (active) {
          setTasks(list.filter((t) => t.status === 'picked_up' || t.status === 'delivered'))
        }
      } catch (err) {
        if (active) showApiError(err, 'Failed to load delivery updates')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [refreshKey, showApiError])

  const handleSubmitProof = async (e) => {
    e.preventDefault()
    if (!selectedTask) return
    setSubmitting(true)
    try {
      await volunteerService.confirmDelivery(selectedTask.dispatch_id, {
        proof_url: proofUrl,
        delivery_notes: deliveryNotes,
      })
      showSuccess(`Delivery proof recorded for Dispatch #${selectedTask.dispatch_id}.`)
      setSelectedTask(null)
      setProofUrl('')
      setDeliveryNotes('')
      reload()
    } catch (err) {
      showApiError(err, 'Proof submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="h3 mb-1 fw-bold">Delivery Updates & Proof Submissions</h1>
        <p className="text-muted small mb-0">
          Record delivery notes and upload proof links for coordinator review.
        </p>
      </div>

      {selectedTask && (
        <div className="card border-info shadow-sm">
          <div className="card-header py-3 d-flex justify-content-between align-items-center">
            <span className="fw-semibold">
              Submit Delivery Proof — Dispatch #{selectedTask.dispatch_id}
            </span>
            <button
              type="button"
              className="btn-close btn-sm"
              onClick={() => setSelectedTask(null)}
            />
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmitProof}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Proof URL *</label>
                  <input
                    type="url"
                    required
                    maxLength={2048}
                    className="form-control"
                    value={proofUrl}
                    onChange={(e) => setProofUrl(e.target.value)}
                    placeholder="https://storage.example.org/proofs/receipt.jpg"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Delivery Notes</label>
                  <input
                    type="text"
                    className="form-control"
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="Recipient confirmation or handoff notes"
                  />
                </div>
              </div>
              <div className="d-flex justify-content-end gap-2 mt-3">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setSelectedTask(null)}
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn btn-primary btn-sm">
                  <Send size={14} className="me-1" />
                  {submitting ? 'Submitting...' : 'Submit Delivery Proof'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-body p-0">
          {loading ? (
            <LoadingSpinner label="Loading deliveries..." />
          ) : tasks.length === 0 ? (
            <EmptyState
              title="No picked-up or delivered tasks yet"
              description="Once you mark an accepted task as picked up, you can submit delivery proof here."
            />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 rl-table">
                <thead className="table-light">
                  <tr>
                    <th>Dispatch</th>
                    <th>Quantity & Area</th>
                    <th>Delivered At</th>
                    <th>Proof Status</th>
                    <th>Reviewer Notes</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((t) => (
                    <tr key={t.dispatch_id}>
                      <td>
                        <div className="fw-semibold">
                          #{t.dispatch_id} — {t.category}
                        </div>
                        <StatusBadge value={t.status} />
                      </td>
                      <td className="small">
                        <div>
                          {formatNumber(t.assigned_quantity)} {t.unit}
                        </div>
                        <div className="text-muted">{t.area}</div>
                      </td>
                      <td className="small">{formatDateTime(t.delivered_at)}</td>
                      <td>
                        {t.proof ? (
                          <StatusBadge value={t.proof.verification_status} />
                        ) : (
                          <span className="text-muted small">Pending submission</span>
                        )}
                      </td>
                      <td className="small text-muted">{t.proof?.reviewer_notes || '—'}</td>
                      <td className="text-end">
                        {t.proof?.verification_status !== 'verified' && (
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() => {
                              setSelectedTask(t)
                              setProofUrl(t.proof?.proof_url || '')
                              setDeliveryNotes(t.delivery_notes || '')
                            }}
                          >
                            {t.proof ? 'Update Proof' : 'Submit Proof'}
                          </button>
                        )}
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

export default VolunteerDeliveriesPage
