import { useCallback, useEffect, useState } from 'react';
import { needsApi, offersApi } from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import {
  EmptyState,
  ErrorAlert,
  LoadingState,
  Modal,
  Pagination,
  StatusBadge,
  UrgencyBadge,
} from '../../components/ui';

const emptyNeed = { category: '', quantity: '', unit: '', urgency: 'MEDIUM', area: '' };

export function AidNeedsPage() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ status: 'OPEN', area: '', category: '', urgency: '', q: '', page: 0 });

  const [editModal, setEditModal] = useState(null); // null | { mode: 'create'|'edit', need? }
  const [form, setForm] = useState(emptyNeed);
  const [saving, setSaving] = useState(false);
  const [modalErr, setModalErr] = useState(null);

  const [allocModal, setAllocModal] = useState(null); // need object
  const [activeOffers, setActiveOffers] = useState([]);
  const [allocForm, setAllocForm] = useState({ offerId: '', allocatedQuantity: '' });
  const [allocErr, setAllocErr] = useState(null);
  const [allocSaving, setAllocSaving] = useState(false);

  const load = useCallback(async (f = filters) => {
    setLoading(true);
    setError(null);
    try {
      const res = await needsApi.list({
        status: f.status,
        area: f.area,
        category: f.category,
        urgency: f.urgency,
        q: f.q,
        page: f.page,
        size: 15,
      });
      setData(res);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load(filters);
  }, [filters.page]); // eslint-disable-line react-hooks/exhaustive-deps

  const openCreate = () => {
    setForm(emptyNeed);
    setModalErr(null);
    setEditModal({ mode: 'create' });
  };

  const openEdit = (need) => {
    setForm({
      category: need.category,
      quantity: String(need.quantity),
      unit: need.unit,
      urgency: need.urgency,
      area: need.area,
    });
    setModalErr(null);
    setEditModal({ mode: 'edit', need });
  };

  const saveNeed = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalErr(null);
    try {
      const payload = {
        category: form.category.trim(),
        quantity: Number(form.quantity),
        unit: form.unit.trim(),
        urgency: form.urgency,
        area: form.area.trim(),
      };
      if (editModal.mode === 'create') {
        await needsApi.create(payload);
        toast.success('Aid need created.');
      } else {
        await needsApi.update(editModal.need.needId, payload);
        toast.success(`Aid need #${editModal.need.needId} updated.`);
      }
      setEditModal(null);
      load(filters);
    } catch (err) {
      setModalErr(err);
    } finally {
      setSaving(false);
    }
  };

  const verify = async (needId) => {
    try {
      await needsApi.verify(needId);
      toast.success(`Need #${needId} verified.`);
      load(filters);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const cancel = async (needId) => {
    if (!window.confirm(`Cancel aid need #${needId}?`)) return;
    try {
      await needsApi.cancel(needId);
      toast.success(`Need #${needId} cancelled.`);
      load(filters);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const openAllocate = async (need) => {
    setAllocModal(need);
    setAllocErr(null);
    setAllocForm({ offerId: '', allocatedQuantity: String(need.remainingQuantity > 0 ? need.remainingQuantity : '') });
    try {
      const res = await offersApi.list({ status: 'ACTIVE', category: need.category, size: 100 });
      setActiveOffers((res.content || []).filter((o) => o.remainingBalance > 0));
    } catch (err) {
      setAllocErr(err);
    }
  };

  const submitAlloc = async (e) => {
    e.preventDefault();
    setAllocSaving(true);
    setAllocErr(null);
    try {
      await needsApi.allocate(allocModal.needId, {
        offerId: Number(allocForm.offerId),
        allocatedQuantity: Number(allocForm.allocatedQuantity),
      });
      toast.success(`Allocated ${allocForm.allocatedQuantity} ${allocModal.unit} to need #${allocModal.needId}.`);
      setAllocModal(null);
      load(filters);
    } catch (err) {
      setAllocErr(err);
    } finally {
      setAllocSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Aid Needs</h1>
          <p className="page-subtitle">Create, verify, edit, cancel, and allocate verified partner offers to needs.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>+ Create Need</button>
      </div>

      <form
        className="filters-bar"
        onSubmit={(e) => {
          e.preventDefault();
          const next = { ...filters, page: 0 };
          setFilters(next);
          load(next);
        }}
      >
        <div className="field">
          <label>Status</label>
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="OPEN">OPEN (Pending + Verified)</option>
            <option value="">All</option>
            <option value="PENDING">PENDING</option>
            <option value="VERIFIED">VERIFIED</option>
            <option value="FULFILLED">FULFILLED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
        <div className="field">
          <label>Urgency</label>
          <select value={filters.urgency} onChange={(e) => setFilters({ ...filters, urgency: e.target.value })}>
            <option value="">All</option>
            <option value="CRITICAL">CRITICAL</option>
            <option value="HIGH">HIGH</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="LOW">LOW</option>
          </select>
        </div>
        <div className="field">
          <label>Area</label>
          <input value={filters.area} onChange={(e) => setFilters({ ...filters, area: e.target.value })} />
        </div>
        <div className="field">
          <label>Category</label>
          <input value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} />
        </div>
        <button type="submit" className="btn btn-primary">Apply</button>
      </form>

      <ErrorAlert error={error} />

      <div className="card card-flush">
        {loading ? (
          <LoadingState />
        ) : !data?.content?.length ? (
          <EmptyState message="No aid needs found." />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Category</th>
                    <th>Area</th>
                    <th>Progress (Alloc / Deliv / Req)</th>
                    <th>Urgency</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.content.map((n) => (
                    <tr key={n.needId}>
                      <td>#{n.needId}</td>
                      <td>
                        <strong>{n.category}</strong>
                        {n.sourceSubmissionId && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            from sub #{n.sourceSubmissionId}
                          </div>
                        )}
                      </td>
                      <td>{n.area}</td>
                      <td>
                        <div>
                          <strong>{n.allocatedQuantity}</strong> / {n.deliveredQuantity} / {n.quantity} {n.unit}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Remaining to allocate: {n.remainingQuantity}
                          {n.partiallyFulfilled ? ' · Partial' : ''}
                        </div>
                      </td>
                      <td><UrgencyBadge urgency={n.urgency} /></td>
                      <td><StatusBadge status={n.status} /></td>
                      <td>
                        <div className="actions-cell">
                          {n.status === 'PENDING' && (
                            <button type="button" className="btn btn-success btn-sm" onClick={() => verify(n.needId)}>
                              Verify
                            </button>
                          )}
                          {n.status === 'VERIFIED' && n.remainingQuantity > 0 && (
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => openAllocate(n)}>
                              Allocate
                            </button>
                          )}
                          {!['FULFILLED', 'CANCELLED'].includes(n.status) && (
                            <>
                              <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(n)}>
                                Edit
                              </button>
                              <button type="button" className="btn btn-danger btn-sm" onClick={() => cancel(n.needId)}>
                                Cancel
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination data={data} onPageChange={(page) => setFilters((f) => ({ ...f, page }))} />
          </>
        )}
      </div>

      {editModal && (
        <Modal
          title={editModal.mode === 'create' ? 'Create Aid Need' : `Edit Aid Need #${editModal.need.needId}`}
          onClose={() => setEditModal(null)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setEditModal(null)}>Cancel</button>
              <button type="submit" form="need-form" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save Need'}
              </button>
            </>
          }
        >
          <ErrorAlert error={modalErr} />
          <form id="need-form" onSubmit={saveNeed} className="form-grid">
            <div className="field">
              <label>Category *</label>
              <input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div className="field">
              <label>Urgency *</label>
              <select value={form.urgency} onChange={(e) => setForm({ ...form, urgency: e.target.value })}>
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>
            <div className="field">
              <label>Quantity *</label>
              <input type="number" min="1" required value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            </div>
            <div className="field">
              <label>Unit *</label>
              <input required value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            </div>
            <div className="field span-2">
              <label>Approximate Area *</label>
              <input required value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
            </div>
          </form>
        </Modal>
      )}

      {allocModal && (
        <Modal
          title={`Allocate Offer to Need #${allocModal.needId}`}
          onClose={() => setAllocModal(null)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setAllocModal(null)}>Cancel</button>
              <button
                type="submit"
                form="alloc-form"
                className="btn btn-primary"
                disabled={allocSaving || activeOffers.length === 0}
              >
                {allocSaving ? 'Allocating…' : 'Create Allocation'}
              </button>
            </>
          }
        >
          <div className="alert alert-info">
            Need: <strong>{allocModal.category}</strong> ({allocModal.unit}) in {allocModal.area} — remaining to allocate:{' '}
            <strong>{allocModal.remainingQuantity} {allocModal.unit}</strong>.
          </div>
          <ErrorAlert error={allocErr} />
          {activeOffers.length === 0 ? (
            <EmptyState message={`No active offers with remaining balance match category "${allocModal.category}".`} />
          ) : (
            <form id="alloc-form" onSubmit={submitAlloc} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field">
                <label>Select Verified Partner Offer *</label>
                <select
                  required
                  value={allocForm.offerId}
                  onChange={(e) => setAllocForm({ ...allocForm, offerId: e.target.value })}
                >
                  <option value="">-- Choose an offer --</option>
                  {activeOffers.map((o) => (
                    <option key={o.offerId} value={o.offerId}>
                      #{o.offerId} · {o.partnerName} · {o.remainingBalance} {o.unit} left ({o.area})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Allocated Quantity ({allocModal.unit}) *</label>
                <input
                  type="number"
                  min="1"
                  max={allocModal.remainingQuantity}
                  required
                  value={allocForm.allocatedQuantity}
                  onChange={(e) => setAllocForm({ ...allocForm, allocatedQuantity: e.target.value })}
                />
              </div>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
