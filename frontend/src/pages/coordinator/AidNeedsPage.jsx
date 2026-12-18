import { Check, Eye, GitCompareArrows, Lock, Plus, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmationDialog from '../../components/common/ConfirmationDialog'
import DataTablePagination from '../../components/common/DataTablePagination'
import EmptyState from '../../components/common/EmptyState'
import FilterDropdown from '../../components/common/FilterDropdown'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Modal from '../../components/common/Modal'
import SearchBar from '../../components/common/SearchBar'
import StatusBadge from '../../components/common/StatusBadge'
import {
  AID_NEED_STATUSES,
  COMMON_CATEGORIES,
  COMMON_UNITS,
  URGENCY_LEVELS,
} from '../../constants/enums'
import { usePagination } from '../../hooks/usePagination'
import { useToast } from '../../hooks/useToast'
import { needsService } from '../../services/needsService'
import { formatDateTime, formatNumber } from '../../utils/formatters'

const INITIAL_NEED = {
  category: COMMON_CATEGORIES[0],
  quantity: '',
  unit: COMMON_UNITS[0],
  urgency: 'MEDIUM',
  area: '',
}

/**
 * Complete Needs Management (`aid_needs`) with category/urgency/status/area filters,
 * details modal, and confirmation dialogs.
 */
function AidNeedsPage() {
  const { showSuccess, showApiError } = useToast()
  const [needs, setNeeds] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(INITIAL_NEED)
  const [submitting, setSubmitting] = useState(false)

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [urgencyFilter, setUrgencyFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [areaFilter, setAreaFilter] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const [detailNeed, setDetailNeed] = useState(null)
  const [confirmAction, setConfirmAction] = useState(null)

  const reloadNeeds = useCallback(() => {
    setLoading(true)
    setRefreshKey((k) => k + 1)
  }, [])

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = await needsService.getNeeds()
        if (active) setNeeds(data)
      } catch (err) {
        if (active) showApiError(err, 'Failed to load aid needs')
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
    return needs.filter((n) => {
      if (categoryFilter && n.category !== categoryFilter) return false
      if (statusFilter && n.status !== statusFilter) return false
      if (urgencyFilter && n.urgency !== urgencyFilter) return false
      if (
        areaFilter.trim() &&
        !n.area.toLowerCase().includes(areaFilter.trim().toLowerCase())
      ) {
        return false
      }
      if (
        search.trim() &&
        !`${n.need_id} ${n.category} ${n.area}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      ) {
        return false
      }
      return true
    })
  }, [needs, categoryFilter, statusFilter, urgencyFilter, areaFilter, search])

  const pagination = usePagination(filtered, 8)

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.area.trim() || !form.quantity || Number(form.quantity) <= 0) {
      showApiError({ message: 'Provide a valid area and quantity greater than 0.' })
      return
    }
    setSubmitting(true)
    try {
      await needsService.createNeed(form)
      showSuccess('Community aid need recorded with PENDING status.')
      setForm(INITIAL_NEED)
      setShowForm(false)
      reloadNeeds()
    } catch (err) {
      showApiError(err, 'Failed to create need')
    } finally {
      setSubmitting(false)
    }
  }

  const executeConfirm = async () => {
    if (!confirmAction) return
    try {
      if (confirmAction.type === 'verify') {
        await needsService.verifyNeed(confirmAction.needId)
        showSuccess(`Need #${confirmAction.needId} verified and opened for allocation.`)
      } else {
        await needsService.cancelNeed(confirmAction.needId)
        showSuccess(`Need #${confirmAction.needId} cancelled.`)
      }
      setConfirmAction(null)
      reloadNeeds()
    } catch (err) {
      showApiError(err, 'Operation failed')
    }
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h1 className="h3 mb-1 fw-bold">Manage Community Aid Needs</h1>
          <p className="text-muted small mb-0">
            Create, filter, verify, and track partial fulfilment progress across community aid needs.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm d-flex align-items-center gap-1"
          onClick={() => setShowForm((prev) => !prev)}
        >
          <Plus size={16} />
          <span>{showForm ? 'Close Form' : 'Add New Need'}</span>
        </button>
      </div>

      {showForm && (
        <div className="card border-info shadow-sm">
          <div className="card-header py-3 d-flex justify-content-between align-items-center">
            <h2 className="h6 mb-0 fw-semibold">Record Community Aid Need</h2>
            <span className="badge text-bg-dark border d-flex align-items-center gap-1">
              <Lock size={12} /> Privacy-Aware Intake
            </span>
          </div>
          <div className="card-body">
            <div className="alert alert-info small">
              <strong>Privacy Rule:</strong> Do not store individual names, phone numbers, or exact
              residential addresses in <code>area</code>. Use approximate ward, zone, or camp names.
            </div>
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
                  <label className="form-label small fw-semibold">Quantity *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    className="form-control"
                    value={form.quantity}
                    onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))}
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
                  <label className="form-label small fw-semibold">Urgency *</label>
                  <select
                    className="form-select"
                    value={form.urgency}
                    onChange={(e) => setForm((p) => ({ ...p, urgency: e.target.value }))}
                  >
                    {URGENCY_LEVELS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Approximate Area / Zone *</label>
                  <input
                    type="text"
                    required
                    maxLength={255}
                    className="form-control"
                    value={form.area}
                    onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))}
                    placeholder="e.g. Ward 4 - Riverfront Community Center"
                  />
                </div>
              </div>
              <div className="d-flex justify-content-end gap-2 mt-3">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn btn-primary btn-sm">
                  {submitting ? 'Saving...' : 'Create Need'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-body">
          <div className="row g-2 mb-3">
            <div className="col-md-3">
              <SearchBar
                value={search}
                onChange={(val) => {
                  setSearch(val)
                  pagination.setPage(1)
                }}
                placeholder="Search ID, category, area..."
              />
            </div>
            <div className="col-md-2">
              <FilterDropdown
                value={categoryFilter}
                onChange={(val) => {
                  setCategoryFilter(val)
                  pagination.setPage(1)
                }}
                options={COMMON_CATEGORIES}
                allLabel="All Categories"
              />
            </div>
            <div className="col-md-2">
              <FilterDropdown
                value={urgencyFilter}
                onChange={(val) => {
                  setUrgencyFilter(val)
                  pagination.setPage(1)
                }}
                options={URGENCY_LEVELS}
                allLabel="All Urgencies"
              />
            </div>
            <div className="col-md-2">
              <FilterDropdown
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(val)
                  pagination.setPage(1)
                }}
                options={AID_NEED_STATUSES}
                allLabel="All Statuses"
              />
            </div>
            <div className="col-md-3">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Filter by area..."
                value={areaFilter}
                onChange={(e) => {
                  setAreaFilter(e.target.value)
                  pagination.setPage(1)
                }}
              />
            </div>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading aid needs..." />
          ) : pagination.paginatedItems.length === 0 ? (
            <EmptyState title="No aid needs match your filters" />
          ) : (
            <>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 rl-table">
                  <thead className="table-light">
                    <tr>
                      <th>Need</th>
                      <th>Area</th>
                      <th>Urgency</th>
                      <th style={{ minWidth: 165 }}>Allocation Balance</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagination.paginatedItems.map((n) => {
                      const pct = Math.min(
                        100,
                        Math.round(((n.allocated_quantity || 0) / n.quantity) * 100),
                      )
                      return (
                        <tr key={n.need_id}>
                          <td>
                            <div className="fw-semibold">
                              #{n.need_id} — {n.category}
                            </div>
                            {n.source_submission_id && (
                              <span className="badge text-bg-dark border text-muted">
                                From Intake #{n.source_submission_id}
                              </span>
                            )}
                          </td>
                          <td className="small">{n.area}</td>
                          <td>
                            <StatusBadge value={n.urgency} />
                          </td>
                          <td>
                            <div className="small d-flex justify-content-between">
                              <span>
                                {formatNumber(n.allocated_quantity || 0)} /{' '}
                                {formatNumber(n.quantity)} {n.unit}
                              </span>
                              <span className="text-muted">{pct}%</span>
                            </div>
                            <div className="progress mt-1" style={{ height: 6 }}>
                              <div
                                className={`progress-bar ${
                                  n.status === 'FULFILLED' ? 'bg-success' : 'bg-info'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </td>
                          <td>
                            <StatusBadge value={n.status} />
                          </td>
                          <td className="small">{formatDateTime(n.created_at)}</td>
                          <td className="text-end">
                            <div className="d-inline-flex gap-1">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                title="View Details"
                                onClick={() => setDetailNeed(n)}
                              >
                                <Eye size={14} />
                              </button>
                              {n.status === 'PENDING' && (
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-success d-flex align-items-center gap-1"
                                  onClick={() =>
                                    setConfirmAction({ type: 'verify', needId: n.need_id })
                                  }
                                >
                                  <Check size={14} />
                                  Verify
                                </button>
                              )}
                              {n.status === 'VERIFIED' && (n.remaining_quantity ?? 0) > 0 && (
                                <Link
                                  to={`/coordinator/allocations?needId=${n.need_id}`}
                                  className="btn btn-sm btn-primary d-flex align-items-center gap-1"
                                >
                                  <GitCompareArrows size={14} />
                                  Allocate
                                </Link>
                              )}
                              {(n.status === 'PENDING' || n.status === 'VERIFIED') && (
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  title="Cancel Need"
                                  onClick={() =>
                                    setConfirmAction({ type: 'cancel', needId: n.need_id })
                                  }
                                >
                                  <X size={14} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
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

      <Modal
        open={Boolean(detailNeed)}
        title={detailNeed ? `Aid Need #${detailNeed.need_id} Details` : ''}
        onClose={() => setDetailNeed(null)}
      >
        {detailNeed && (
          <div className="row g-3 small">
            <div className="col-sm-6">
              <strong>Category:</strong> {detailNeed.category}
            </div>
            <div className="col-sm-6">
              <strong>Status:</strong> <StatusBadge value={detailNeed.status} />
            </div>
            <div className="col-sm-6">
              <strong>Urgency:</strong> <StatusBadge value={detailNeed.urgency} />
            </div>
            <div className="col-sm-6">
              <strong>Approximate Area:</strong> {detailNeed.area}
            </div>
            <div className="col-sm-6">
              <strong>Requested Quantity:</strong> {formatNumber(detailNeed.quantity)}{' '}
              {detailNeed.unit}
            </div>
            <div className="col-sm-6">
              <strong>Allocated / Remaining:</strong>{' '}
              {formatNumber(detailNeed.allocated_quantity)} /{' '}
              {formatNumber(detailNeed.remaining_quantity)} {detailNeed.unit}
            </div>
            <div className="col-sm-6">
              <strong>Created By:</strong> {detailNeed.created_by_name || `User #${detailNeed.created_by}`}
            </div>
            <div className="col-sm-6">
              <strong>Verified By:</strong>{' '}
              {detailNeed.verified_by_name ||
                (detailNeed.verified_by ? `User #${detailNeed.verified_by}` : 'Pending verification')}
            </div>
            <div className="col-sm-6">
              <strong>Created At:</strong> {formatDateTime(detailNeed.created_at)}
            </div>
            <div className="col-sm-6">
              <strong>Source Submission ID:</strong>{' '}
              {detailNeed.source_submission_id ? `#${detailNeed.source_submission_id}` : 'Direct entry'}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        open={Boolean(confirmAction)}
        title={confirmAction?.type === 'verify' ? 'Verify Aid Need' : 'Cancel Aid Need'}
        message={
          confirmAction?.type === 'verify'
            ? `Verify Aid Need #${confirmAction?.needId} and open it for resource allocation?`
            : `Cancel Aid Need #${confirmAction?.needId}?`
        }
        confirmLabel={confirmAction?.type === 'verify' ? 'Verify Need' : 'Cancel Need'}
        confirmVariant={confirmAction?.type === 'verify' ? 'success' : 'danger'}
        onConfirm={executeConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  )
}

export default AidNeedsPage
