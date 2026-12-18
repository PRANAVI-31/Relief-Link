import { Edit3, Lock, Package, Plus, Power } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Modal from '../../components/common/Modal'
import StatusBadge from '../../components/common/StatusBadge'
import { COMMON_CATEGORIES, COMMON_UNITS } from '../../constants/enums'
import { useToast } from '../../hooks/useToast'
import { partnerService } from '../../services/partnerService'
import { formatDate, formatNumber } from '../../utils/formatters'

const INITIAL_OFFER = {
  category: COMMON_CATEGORIES[0],
  available_quantity: '',
  unit: COMMON_UNITS[0],
  area: '',
  availability_start: '',
  availability_end: '',
  description: '',
}

/**
 * Partner resource offers (`resource_offers`): create, edit details/quantity, toggle ACTIVE/INACTIVE.
 */
function PartnerOffersPage() {
  const { showSuccess, showApiError } = useToast()
  const [org, setOrg] = useState(null)
  const [offers, setOffers] = useState([])
  const [form, setForm] = useState(INITIAL_OFFER)
  const [editingOffer, setEditingOffer] = useState(null)
  const [editForm, setEditForm] = useState(INITIAL_OFFER)
  const [loading, setLoading] = useState(true)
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
        const profile = await partnerService.getMyPartnerProfile()
        if (!active) return
        setOrg(profile.organization)
        if (profile.organization) {
          const list = await partnerService.getMyOffers(profile.organization.partner_id)
          if (active) setOffers(list)
        } else {
          setOffers([])
        }
      } catch (err) {
        if (active) showApiError(err, 'Failed to load partner offers')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [refreshKey, showApiError])

  const isVerified = org?.verification_status === 'VERIFIED'

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!isVerified) return
    setSubmitting(true)
    try {
      await partnerService.createOffer(form)
      showSuccess('Resource offer published and visible to coordinators.')
      setForm(INITIAL_OFFER)
      reloadData()
    } catch (err) {
      showApiError(err, 'Failed to publish offer')
    } finally {
      setSubmitting(false)
    }
  }

  const openEditModal = (offer) => {
    setEditingOffer(offer)
    setEditForm({
      category: offer.category,
      available_quantity: offer.available_quantity,
      unit: offer.unit,
      area: offer.area,
      availability_start: offer.availability_start || '',
      availability_end: offer.availability_end || '',
      description: offer.description || '',
    })
  }

  const handleSaveEdit = async (e) => {
    e.preventDefault()
    if (!editingOffer) return
    setSubmitting(true)
    try {
      await partnerService.updateOffer(editingOffer.offer_id, editForm)
      showSuccess(`Offer #${editingOffer.offer_id} updated.`)
      setEditingOffer(null)
      reloadData()
    } catch (err) {
      showApiError(err, 'Failed to update offer')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleStatus = async (offer) => {
    const nextStatus = offer.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    try {
      await partnerService.updateOfferStatus(offer.offer_id, nextStatus)
      showSuccess(`Offer #${offer.offer_id} marked ${nextStatus}.`)
      reloadData()
    } catch (err) {
      showApiError(err, 'Status update failed')
    }
  }

  if (loading) {
    return <LoadingSpinner label="Loading resource offers..." />
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="h3 mb-1 fw-bold">Partner Resource Offers</h1>
        <p className="text-muted small mb-0">
          Publish, edit, and manage availability windows for your resource offers.
        </p>
      </div>

      {!isVerified ? (
        <div className="alert alert-warning d-flex align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-2">
            <Lock size={18} />
            <span>
              <strong>Publishing Restricted:</strong> Only <code>VERIFIED</code> partner
              organizations can publish resource offers. Current status:{' '}
              <StatusBadge value={org?.verification_status || 'PENDING'} />
            </span>
          </div>
          <Link to="/partner/verification" className="btn btn-sm btn-outline-light">
            Check Verification
          </Link>
        </div>
      ) : (
        <div className="card">
          <div className="card-header py-3 d-flex align-items-center gap-2">
            <Plus size={16} className="rl-text-accent" />
            <h2 className="h6 mb-0 fw-semibold">Publish New Resource Offer</h2>
          </div>
          <div className="card-body">
            <form onSubmit={handleCreate}>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Category *</label>
                  <select
                    className="form-select"
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  >
                    {COMMON_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-2">
                  <label className="form-label small fw-semibold">Available Qty *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    className="form-control"
                    value={form.available_quantity}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, available_quantity: e.target.value }))
                    }
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label small fw-semibold">Unit *</label>
                  <select
                    className="form-select"
                    value={form.unit}
                    onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))}
                  >
                    {COMMON_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Location Area *</label>
                  <input
                    type="text"
                    required
                    maxLength={255}
                    className="form-control"
                    value={form.area}
                    onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))}
                    placeholder="e.g. East Hub / North Ward"
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Available From</label>
                  <input
                    type="date"
                    className="form-control"
                    value={form.availability_start}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, availability_start: e.target.value }))
                    }
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Available Until</label>
                  <input
                    type="date"
                    className="form-control"
                    value={form.availability_end}
                    onChange={(e) => setForm((p) => ({ ...p, availability_end: e.target.value }))}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Description</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Packaging, storage notes, pickup instructions"
                  />
                </div>
              </div>
              <div className="d-flex justify-content-end mt-3">
                <button type="submit" disabled={submitting} className="btn btn-primary btn-sm">
                  {submitting ? 'Publishing...' : 'Publish Offer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header py-3 d-flex align-items-center gap-2">
          <Package size={16} className="rl-text-accent" />
          <h2 className="h6 mb-0 fw-semibold">Published Offers</h2>
        </div>
        <div className="card-body p-0">
          {offers.length === 0 ? (
            <EmptyState title="No offers published yet" />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 rl-table">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Category</th>
                    <th>Area</th>
                    <th>Available / Remaining</th>
                    <th>Window</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {offers.map((o) => (
                    <tr key={o.offer_id}>
                      <td className="fw-semibold">#{o.offer_id}</td>
                      <td>
                        <div className="fw-medium">{o.category}</div>
                        <div className="small text-muted">{o.description}</div>
                      </td>
                      <td className="small">{o.area}</td>
                      <td className="small">
                        <strong className="rl-text-accent">
                          {formatNumber(o.remaining_quantity ?? o.available_quantity)}
                        </strong>{' '}
                        remaining of {formatNumber(o.available_quantity)} {o.unit}
                      </td>
                      <td className="small">
                        {formatDate(o.availability_start)} – {formatDate(o.availability_end)}
                      </td>
                      <td>
                        <StatusBadge value={o.status} />
                      </td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            title="Edit Offer"
                            onClick={() => openEditModal(o)}
                          >
                            <Edit3 size={13} />
                          </button>
                          {o.status !== 'EXPIRED' && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                              onClick={() => handleToggleStatus(o)}
                            >
                              <Power size={13} />
                              {o.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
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

      <Modal
        open={Boolean(editingOffer)}
        title={editingOffer ? `Edit Resource Offer #${editingOffer.offer_id}` : ''}
        onClose={() => setEditingOffer(null)}
      >
        <form onSubmit={handleSaveEdit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Category *</label>
              <select
                className="form-select"
                value={editForm.category}
                onChange={(e) => setEditForm((p) => ({ ...p, category: e.target.value }))}
              >
                {COMMON_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Available Qty *</label>
              <input
                type="number"
                min={Math.max(1, editingOffer?.allocated_quantity || 1)}
                required
                className="form-control"
                value={editForm.available_quantity}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, available_quantity: e.target.value }))
                }
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Unit *</label>
              <select
                className="form-select"
                value={editForm.unit}
                onChange={(e) => setEditForm((p) => ({ ...p, unit: e.target.value }))}
              >
                {COMMON_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-12">
              <label className="form-label small fw-semibold">Location Area *</label>
              <input
                type="text"
                required
                maxLength={255}
                className="form-control"
                value={editForm.area}
                onChange={(e) => setEditForm((p) => ({ ...p, area: e.target.value }))}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Available From</label>
              <input
                type="date"
                className="form-control"
                value={editForm.availability_start}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, availability_start: e.target.value }))
                }
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Available Until</label>
              <input
                type="date"
                className="form-control"
                value={editForm.availability_end}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, availability_end: e.target.value }))
                }
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold">Description</label>
              <textarea
                rows={2}
                className="form-control"
                value={editForm.description}
                onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
          </div>
          <div className="d-flex justify-content-end gap-2 mt-3">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setEditingOffer(null)}
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn btn-primary btn-sm">
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default PartnerOffersPage
