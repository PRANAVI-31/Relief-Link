import { ArrowRight, CheckCircle, GitCompareArrows, Truck, XCircle } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import StatusBadge from '../../components/common/StatusBadge'
import { useToast } from '../../hooks/useToast'
import { allocationService } from '../../services/allocationService'
import { needsService } from '../../services/needsService'
import { offerService } from '../../services/offerService'
import { formatDate, formatDateTime, formatNumber } from '../../utils/formatters'

/**
 * Two-panel Coordinator Allocation Workspace:
 * LEFT PANEL: Selected community need details & remaining quantity
 * RIGHT PANEL: Matching available offers & allocation reservation form
 */
function AllocationWorkspacePage() {
  const [searchParams] = useSearchParams()
  const { showSuccess, showApiError } = useToast()

  const [needs, setNeeds] = useState([])
  const [offers, setOffers] = useState([])
  const [allocations, setAllocations] = useState([])
  const [loading, setLoading] = useState(true)

  const [selectedNeedId, setSelectedNeedId] = useState(searchParams.get('needId') || '')
  const [selectedOfferId, setSelectedOfferId] = useState('')
  const [allocatedQty, setAllocatedQty] = useState('')
  const [qtyError, setQtyError] = useState('')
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
        const [n, o, a] = await Promise.all([
          needsService.getNeeds(),
          offerService.getOffers(),
          allocationService.getAllocations(),
        ])
        if (!active) return
        setNeeds(n)
        setOffers(o)
        setAllocations(a)
      } catch (err) {
        if (active) showApiError(err, 'Failed to load allocation workspace')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [refreshKey, showApiError])

  const verifiedOpenNeeds = useMemo(
    () => needs.filter((n) => n.status === 'VERIFIED' && (n.remaining_quantity ?? 0) > 0),
    [needs],
  )

  const selectedNeed = useMemo(
    () => needs.find((n) => String(n.need_id) === String(selectedNeedId)) || null,
    [needs, selectedNeedId],
  )

  const matchableOffers = useMemo(() => {
    return offers
      .filter(
        (o) =>
          o.status === 'ACTIVE' &&
          o.partner_verification_status === 'VERIFIED' &&
          (o.remaining_quantity ?? o.available_quantity) > 0,
      )
      .map((o) => {
        let matchScore = 0
        if (selectedNeed) {
          if (o.category === selectedNeed.category) matchScore += 2
          const needAreaFirst = selectedNeed.area.split('-')[0].trim().toLowerCase()
          if (o.area.toLowerCase().includes(needAreaFirst)) matchScore += 1
        }
        return { ...o, matchScore }
      })
      .sort((a, b) => b.matchScore - a.matchScore)
  }, [offers, selectedNeed])

  const selectedOffer = useMemo(
    () => matchableOffers.find((o) => String(o.offer_id) === String(selectedOfferId)) || null,
    [matchableOffers, selectedOfferId],
  )

  const maxAllowed = useMemo(() => {
    if (!selectedNeed || !selectedOffer) return 0
    return Math.min(
      selectedNeed.remaining_quantity ?? selectedNeed.quantity,
      selectedOffer.remaining_quantity ?? selectedOffer.available_quantity,
    )
  }, [selectedNeed, selectedOffer])

  const handleQtyChange = (val) => {
    setAllocatedQty(val)
    const num = Number(val)
    if (!val) {
      setQtyError('')
      return
    }
    if (num <= 0) {
      setQtyError('Allocated quantity must be greater than 0.')
    } else if (selectedOffer && num > (selectedOffer.remaining_quantity ?? 0)) {
      setQtyError(
        `Exceeds offer remaining balance (${selectedOffer.remaining_quantity} ${selectedOffer.unit}).`,
      )
    } else if (selectedNeed && num > (selectedNeed.remaining_quantity ?? 0)) {
      setQtyError(
        `Exceeds remaining need quantity (${selectedNeed.remaining_quantity} ${selectedNeed.unit}).`,
      )
    } else {
      setQtyError('')
    }
  }

  const handleAllocate = async (e) => {
    e.preventDefault()
    if (!selectedNeed || !selectedOffer) return
    const qty = Number(allocatedQty)
    if (!qty || qty <= 0) {
      setQtyError('Allocated quantity must be greater than 0.')
      return
    }
    if (qty > (selectedOffer.remaining_quantity ?? 0)) {
      setQtyError(
        `Cannot allocate ${qty}. Offer #${selectedOffer.offer_id} only has ${selectedOffer.remaining_quantity} remaining.`,
      )
      return
    }
    if (qty > (selectedNeed.remaining_quantity ?? 0)) {
      setQtyError(
        `Cannot allocate ${qty}. Need #${selectedNeed.need_id} only requires ${selectedNeed.remaining_quantity} more.`,
      )
      return
    }

    setSubmitting(true)
    try {
      await allocationService.createAllocation(selectedNeed.need_id, {
        offer_id: selectedOffer.offer_id,
        allocated_quantity: qty,
      })
      showSuccess(
        `Allocated ${qty} ${selectedNeed.unit} from Offer #${selectedOffer.offer_id} to Need #${selectedNeed.need_id}.`,
      )
      setAllocatedQty('')
      setQtyError('')
      setSelectedOfferId('')
      reloadData()
    } catch (err) {
      showApiError(err, 'Allocation Rejected')
    } finally {
      setSubmitting(false)
    }
  }

  const handleStatusChange = async (allocationId, status) => {
    try {
      await allocationService.updateAllocationStatus(allocationId, status)
      showSuccess(`Allocation #${allocationId} updated to ${status}.`)
      reloadData()
    } catch (err) {
      showApiError(err, 'Failed to update allocation')
    }
  }

  if (loading) {
    return <LoadingSpinner label="Loading Allocation Workspace..." />
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="h3 mb-1 fw-bold">Resource Allocation Workspace</h1>
        <p className="text-muted small mb-0">
          Reserve quantities from verified partner offers against verified community needs. Supports
          partial fulfilment across multiple offers; needs remain open until delivery verification.
        </p>
      </div>

      <div className="row g-4">
        {/* LEFT PANEL: Selected Community Need */}
        <div className="col-lg-5">
          <div className="card h-100">
            <div className="card-header py-3">
              <h2 className="h6 mb-0 fw-semibold">Left Panel — Selected Community Need</h2>
            </div>
            <div className="card-body d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-semibold">Verified Aid Need *</label>
                <select
                  className="form-select"
                  value={selectedNeedId}
                  onChange={(e) => {
                    setSelectedNeedId(e.target.value)
                    setSelectedOfferId('')
                    setAllocatedQty('')
                    setQtyError('')
                  }}
                >
                  <option value="">Select a verified community need...</option>
                  {verifiedOpenNeeds.map((n) => (
                    <option key={n.need_id} value={n.need_id}>
                      #{n.need_id} [{n.urgency}] {n.category} — {n.remaining_quantity} {n.unit} left
                    </option>
                  ))}
                </select>
              </div>

              {selectedNeed ? (
                <div className="p-3 rounded-3 bg-light border small d-flex flex-column gap-2">
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="fw-bold text-white">
                      Need #{selectedNeed.need_id} — {selectedNeed.category}
                    </span>
                    <StatusBadge value={selectedNeed.status} />
                  </div>
                  <div>
                    <strong>Urgency:</strong> <StatusBadge value={selectedNeed.urgency} />
                  </div>
                  <div>
                    <strong>Area:</strong> {selectedNeed.area}
                  </div>
                  <div>
                    <strong>Required Quantity:</strong> {formatNumber(selectedNeed.quantity)}{' '}
                    {selectedNeed.unit}
                  </div>
                  <div>
                    <strong>Already Allocated:</strong>{' '}
                    {formatNumber(selectedNeed.allocated_quantity)} {selectedNeed.unit}
                  </div>
                  <div className="pt-2 border-top">
                    <strong>Remaining Balance Needed:</strong>{' '}
                    <span className="rl-text-accent fw-bold">
                      {formatNumber(selectedNeed.remaining_quantity)} {selectedNeed.unit}
                    </span>
                  </div>
                </div>
              ) : (
                <EmptyState
                  title="Select a need to begin"
                  description="Choose a VERIFIED community need above to highlight matching partner offers."
                />
              )}

              {selectedNeed && selectedOffer && (
                <form onSubmit={handleAllocate} className="border-top pt-3 mt-auto">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="form-label small fw-semibold mb-0">
                      Quantity to Allocate ({selectedNeed.unit}) *
                    </label>
                    {maxAllowed > 0 && (
                      <button
                        type="button"
                        className="btn btn-link btn-sm p-0 text-decoration-none rl-text-accent"
                        onClick={() => handleQtyChange(String(maxAllowed))}
                      >
                        Use max ({maxAllowed})
                      </button>
                    )}
                  </div>
                  <input
                    type="number"
                    min={1}
                    className={`form-control mb-2 ${qtyError ? 'is-invalid' : ''}`}
                    value={allocatedQty}
                    onChange={(e) => handleQtyChange(e.target.value)}
                    placeholder={`Enter 1 to ${maxAllowed}`}
                    required
                  />
                  {qtyError && <div className="invalid-feedback d-block mb-2">{qtyError}</div>}

                  <button
                    type="submit"
                    disabled={submitting || Boolean(qtyError) || !allocatedQty}
                    className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                  >
                    <GitCompareArrows size={16} />
                    <span>
                      {submitting
                        ? 'Reserving...'
                        : `Allocate from Offer #${selectedOffer.offer_id}`}
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Matching Available Offers */}
        <div className="col-lg-7">
          <div className="card h-100">
            <div className="card-header py-3 d-flex justify-content-between align-items-center">
              <h2 className="h6 mb-0 fw-semibold">
                Right Panel — Matching Available Offers
              </h2>
              <span className="badge text-bg-dark border">{matchableOffers.length} active</span>
            </div>
            <div className="card-body p-0">
              {matchableOffers.length === 0 ? (
                <EmptyState title="No active offers with remaining balance" />
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0 rl-table">
                    <thead className="table-light">
                      <tr>
                        <th>Offer & Category</th>
                        <th>Partner & Area</th>
                        <th>Remaining Balance</th>
                        <th>Availability</th>
                        <th className="text-end">Select</th>
                      </tr>
                    </thead>
                    <tbody>
                      {matchableOffers.map((o) => {
                        const isSelected = String(o.offer_id) === String(selectedOfferId)
                        return (
                          <tr key={o.offer_id} className={isSelected ? 'table-active' : ''}>
                            <td>
                              <div className="fw-medium">
                                #{o.offer_id} {o.category}
                              </div>
                              {o.matchScore >= 2 && (
                                <span className="badge text-bg-success">Category Match</span>
                              )}
                            </td>
                            <td className="small">
                              <div>{o.organization_name}</div>
                              <div className="text-muted">{o.area}</div>
                            </td>
                            <td className="small">
                              <strong className="rl-text-accent">
                                {formatNumber(o.remaining_quantity)}
                              </strong>{' '}
                              / {formatNumber(o.available_quantity)} {o.unit}
                            </td>
                            <td className="small">
                              {formatDate(o.availability_start)} – {formatDate(o.availability_end)}
                            </td>
                            <td className="text-end">
                              <button
                                type="button"
                                className={`btn btn-sm ${
                                  isSelected ? 'btn-primary' : 'btn-outline-primary'
                                }`}
                                onClick={() => {
                                  setSelectedOfferId(String(o.offer_id))
                                  setQtyError('')
                                }}
                              >
                                {isSelected ? 'Selected' : 'Select'} <ArrowRight size={13} />
                              </button>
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
      </div>

      {/* Allocation History & Status */}
      <div className="card">
        <div className="card-header py-3">
          <h2 className="h6 mb-0 fw-semibold">Allocation History & Status</h2>
        </div>
        <div className="card-body p-0">
          {allocations.length === 0 ? (
            <EmptyState title="No allocations created yet" />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 rl-table">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Need</th>
                    <th>Offer / Partner</th>
                    <th>Allocated</th>
                    <th>Dispatched</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allocations.map((a) => (
                    <tr key={a.allocation_id}>
                      <td className="fw-semibold">#{a.allocation_id}</td>
                      <td className="small">
                        <div>
                          Need #{a.need_id} — {a.need_category}
                        </div>
                        <div className="text-muted">{a.need_area}</div>
                      </td>
                      <td className="small">
                        <div>Offer #{a.offer_id}</div>
                        <div className="text-muted">{a.partner_name}</div>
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
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          {(a.status === 'approved' || a.status === 'allocated') &&
                            a.remaining_to_dispatch > 0 && (
                              <Link
                                to={`/coordinator/dispatches?allocationId=${a.allocation_id}`}
                                className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                              >
                                <Truck size={13} />
                                Dispatch
                              </Link>
                            )}
                          {a.status === 'pending' && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-success"
                              title="Approve"
                              onClick={() => handleStatusChange(a.allocation_id, 'approved')}
                            >
                              <CheckCircle size={13} />
                            </button>
                          )}
                          {a.status !== 'completed' && a.status !== 'cancelled' && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              title="Cancel Allocation"
                              onClick={() => handleStatusChange(a.allocation_id, 'cancelled')}
                            >
                              <XCircle size={13} />
                            </button>
                          )}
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

export default AllocationWorkspacePage
