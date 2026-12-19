import { useCallback, useEffect, useState } from 'react';
import { allocationsApi, dispatchesApi, volunteersApi } from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import {
  EmptyState,
  ErrorAlert,
  LoadingState,
  Modal,
  Pagination,
  StatusBadge,
  UrgencyBadge,
  formatDateTime,
} from '../../components/ui';

export function AllocationsPage() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);

  const [dispatchModal, setDispatchModal] = useState(null);
  const [volunteers, setVolunteers] = useState([]);
  const [dispatchForm, setDispatchForm] = useState({
    volunteerUserId: '',
    assignedQuantity: '',
    plannedAt: '',
    deliveryNotes: '',
  });
  const [saving, setSaving] = useState(false);
  const [modalErr, setModalErr] = useState(null);

  const load = useCallback(async (st = status, p = page) => {
    setLoading(true);
    setError(null);
    try {
      const res = await allocationsApi.list({ status: st, page: p, size: 15 });
      setData(res);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [status, page]);

  useEffect(() => {
    load(status, page);
  }, [status, page]); // eslint-disable-line react-hooks/exhaustive-deps

  const cancelAllocation = async (id) => {
    if (!window.confirm(`Cancel allocation #${id}?`)) return;
    try {
      await allocationsApi.updateStatus(id, 'cancelled');
      toast.success(`Allocation #${id} cancelled.`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const openDispatch = async (alloc) => {
    setDispatchModal(alloc);
    setModalErr(null);
    setDispatchForm({
      volunteerUserId: '',
      assignedQuantity: String(alloc.remainingToDispatch > 0 ? alloc.remainingToDispatch : ''),
      plannedAt: '',
      deliveryNotes: '',
    });
    try {
      const res = await volunteersApi.list({ availabilityStatus: 'AVAILABLE', size: 100 });
      setVolunteers(res.content || []);
    } catch (err) {
      setModalErr(err);
    }
  };

  const submitDispatch = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalErr(null);
    try {
      await dispatchesApi.create({
        allocationId: dispatchModal.allocationId,
        volunteerUserId: Number(dispatchForm.volunteerUserId),
        assignedQuantity: Number(dispatchForm.assignedQuantity),
        plannedAt: dispatchForm.plannedAt ? `${dispatchForm.plannedAt}:00` : null,
        deliveryNotes: dispatchForm.deliveryNotes.trim() || null,
      });
      toast.success(`Dispatch task assigned for allocation #${dispatchModal.allocationId}.`);
      setDispatchModal(null);
      load();
    } catch (err) {
      setModalErr(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Allocations</h1>
          <p className="page-subtitle">Track resource allocations and assign available volunteers with full pickup &amp; delivery details.</p>
        </div>
      </div>

      <div className="filters-bar">
        <div className="field">
          <label>Status</label>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
            <option value="">All</option>
            <option value="allocated">allocated</option>
            <option value="completed">completed</option>
            <option value="cancelled">cancelled</option>
          </select>
        </div>
      </div>

      <ErrorAlert error={error} />

      <div className="card card-flush">
        {loading ? (
          <LoadingState />
        ) : !data?.content?.length ? (
          <EmptyState message="No allocations found." />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Deliver To (Need)</th>
                    <th>Collect From (Partner)</th>
                    <th>Quantities (Dispatched / Alloc)</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.content.map((a) => (
                    <tr key={a.allocationId}>
                      <td>#{a.allocationId}</td>
                      <td>
                        <strong>#{a.needId} {a.needCategory}</strong>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {a.needArea} {a.needUrgency ? `· ${a.needUrgency}` : ''}
                        </div>
                      </td>
                      <td>
                        <strong>{a.partnerName}</strong>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          Offer #{a.offerId} · {a.pickupArea || a.pickupAddress || '—'}
                        </div>
                      </td>
                      <td>
                        <strong>{a.dispatchedQuantity}</strong> / {a.allocatedQuantity} {a.unit}
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          Un-dispatched: {a.remainingToDispatch}
                        </div>
                      </td>
                      <td><StatusBadge status={a.status} /></td>
                      <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{formatDateTime(a.createdAt)}</td>
                      <td>
                        <div className="actions-cell">
                          {!['completed', 'cancelled'].includes(a.status) && a.remainingToDispatch > 0 && (
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => openDispatch(a)}>
                              Assign Dispatch
                            </button>
                          )}
                          {!['completed', 'cancelled'].includes(a.status) && a.dispatchedQuantity === 0 && (
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => cancelAllocation(a.allocationId)}>
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination data={data} onPageChange={setPage} />
          </>
        )}
      </div>

      {dispatchModal && (
        <Modal
          large
          title={`Assign Dispatch — Allocation #${dispatchModal.allocationId}`}
          onClose={() => setDispatchModal(null)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setDispatchModal(null)}>Cancel</button>
              <button
                type="submit"
                form="dispatch-form"
                className="btn btn-primary"
                disabled={saving || volunteers.length === 0}
              >
                {saving ? 'Assigning…' : 'Assign Volunteer'}
              </button>
            </>
          }
        >
          <div className="grid-2" style={{ marginBottom: 16 }}>
            <div className="card" style={{ padding: 14, background: 'var(--surface-muted)' }}>
              <div className="kv-label" style={{ marginBottom: 6 }}>Collect From (Pickup)</div>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{dispatchModal.partnerName}</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                <div><strong>Area:</strong> {dispatchModal.pickupArea || '—'}</div>
                <div><strong>Address:</strong> {dispatchModal.pickupAddress || '—'}</div>
                <div><strong>Contact:</strong> {dispatchModal.pickupContactName || '—'} {dispatchModal.pickupContactPhone ? `(${dispatchModal.pickupContactPhone})` : ''}</div>
                {dispatchModal.pickupDescription && (
                  <div style={{ marginTop: 4 }}><strong>Items:</strong> {dispatchModal.pickupDescription}</div>
                )}
              </div>
            </div>
            <div className="card" style={{ padding: 14, background: 'var(--surface-muted)' }}>
              <div className="kv-label" style={{ marginBottom: 6 }}>Deliver To (Area Requirement)</div>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>
                {dispatchModal.needCategory} — {dispatchModal.remainingToDispatch} {dispatchModal.unit} remaining
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                <div><strong>Destination Area:</strong> {dispatchModal.needArea}</div>
                <div style={{ marginTop: 4 }}><strong>Urgency:</strong> <UrgencyBadge urgency={dispatchModal.needUrgency} /></div>
                <div style={{ marginTop: 4 }}><strong>Need / Offer:</strong> Need #{dispatchModal.needId} · Offer #{dispatchModal.offerId}</div>
              </div>
            </div>
          </div>

          <ErrorAlert error={modalErr} />
          {volunteers.length === 0 ? (
            <EmptyState message="No AVAILABLE volunteers found right now." />
          ) : (
            <form id="dispatch-form" onSubmit={submitDispatch} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field">
                <label>Available Volunteer *</label>
                <select
                  required
                  value={dispatchForm.volunteerUserId}
                  onChange={(e) => setDispatchForm({ ...dispatchForm, volunteerUserId: e.target.value })}
                >
                  <option value="">-- Choose a volunteer --</option>
                  {volunteers.map((v) => (
                    <option key={v.userId} value={v.userId}>
                      {v.fullName} · {[v.city, v.state].filter(Boolean).join(', ') || 'No city'} · {v.phoneNumber || 'No phone'} · {v.skills || 'General'}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Assigned Quantity ({dispatchModal.unit}) *</label>
                  <input
                    type="number"
                    min="1"
                    max={dispatchModal.remainingToDispatch}
                    required
                    value={dispatchForm.assignedQuantity}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, assignedQuantity: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Planned Delivery Time (optional)</label>
                  <input
                    type="datetime-local"
                    value={dispatchForm.plannedAt}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, plannedAt: e.target.value })}
                  />
                </div>
              </div>
              <div className="field">
                <label>Pickup / Delivery Instructions</label>
                <textarea
                  value={dispatchForm.deliveryNotes}
                  onChange={(e) => setDispatchForm({ ...dispatchForm, deliveryNotes: e.target.value })}
                  placeholder="e.g., Collect from main gate before 4 PM, hand over to ward office contact, special handling notes."
                />
              </div>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
