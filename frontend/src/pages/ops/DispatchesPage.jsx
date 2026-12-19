import { useCallback, useEffect, useState } from 'react';
import { dispatchesApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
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

export function DispatchesPage() {
  const { hasRole } = useAuth();
  const toast = useToast();
  const isOps = hasRole('ADMIN', 'COORDINATOR');

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('');
  const [overdue, setOverdue] = useState('');
  const [page, setPage] = useState(0);

  const [detailTask, setDetailTask] = useState(null);
  const [confirmTask, setConfirmTask] = useState(null);
  const [proofForm, setProofForm] = useState({ proofUrl: '', notes: '' });
  const [saving, setSaving] = useState(false);
  const [modalErr, setModalErr] = useState(null);

  const load = useCallback(async (st = status, ov = overdue, p = page) => {
    setLoading(true);
    setError(null);
    try {
      const res = await dispatchesApi.list({
        status: st,
        overdue: ov === 'true' ? true : undefined,
        page: p,
        size: 15,
      });
      setData(res);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [status, overdue, page]);

  useEffect(() => {
    load(status, overdue, page);
  }, [status, overdue, page]); // eslint-disable-line react-hooks/exhaustive-deps

  const transition = async (id, next) => {
    try {
      await dispatchesApi.updateStatus(id, { status: next });
      toast.success(`Dispatch #${id} marked ${next}.`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const submitProof = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalErr(null);
    try {
      await dispatchesApi.confirmDelivery(confirmTask.dispatchId, {
        proofUrl: proofForm.proofUrl.trim(),
        notes: proofForm.notes.trim() || null,
      });
      toast.success(
        isOps
          ? `Delivery confirmed and verified for dispatch #${confirmTask.dispatchId}.`
          : `Delivery proof submitted for dispatch #${confirmTask.dispatchId} (pending coordinator verification).`
      );
      setConfirmTask(null);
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
          <h1>{isOps ? 'Dispatch Tasks' : 'My Dispatch Tasks'}</h1>
          <p className="page-subtitle">
            {isOps
              ? 'Monitor volunteer assignments with pickup locations, delivery areas, overdue alerts, and proof verification.'
              : 'View where to collect goods, where to deliver them, update task progress, and submit delivery proof.'}
          </p>
        </div>
      </div>

      <div className="filters-bar">
        <div className="field">
          <label>Status</label>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
            <option value="">All</option>
            <option value="pending">pending</option>
            <option value="accepted">accepted</option>
            <option value="picked_up">picked_up</option>
            <option value="delivered">delivered</option>
            <option value="declined">declined</option>
            <option value="cancelled">cancelled</option>
          </select>
        </div>
        <div className="field">
          <label>Overdue</label>
          <select value={overdue} onChange={(e) => { setOverdue(e.target.value); setPage(0); }}>
            <option value="">All</option>
            <option value="true">Overdue only</option>
          </select>
        </div>
      </div>

      <ErrorAlert error={error} />

      <div className="card card-flush">
        {loading ? (
          <LoadingState />
        ) : !data?.content?.length ? (
          <EmptyState message="No dispatch tasks found." />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Cargo</th>
                    <th>Collect From (Pickup)</th>
                    <th>Deliver To (Area)</th>
                    {isOps && <th>Volunteer</th>}
                    <th>Planned At</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.content.map((t) => (
                    <tr key={t.dispatchId}>
                      <td>#{t.dispatchId}</td>
                      <td>
                        <strong>{t.assignedQuantity} {t.unit} · {t.category}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Alloc #{t.allocationId} · Need #{t.needId}
                        </div>
                      </td>
                      <td>
                        <strong>{t.partnerName || '—'}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {t.pickupArea || t.pickupAddress || '—'}
                        </div>
                      </td>
                      <td>
                        <div><strong>{t.area}</strong></div>
                        {t.needUrgency && (
                          <div style={{ marginTop: 3 }}>
                            <UrgencyBadge urgency={t.needUrgency} />
                          </div>
                        )}
                      </td>
                      {isOps && (
                        <td>
                          <div><strong>{t.volunteerName}</strong></div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {t.volunteerPhone || '—'}
                          </div>
                        </td>
                      )}
                      <td style={{ fontSize: '0.78rem' }}>
                        {formatDateTime(t.plannedAt)}
                        {t.overdue && (
                          <div style={{ marginTop: 3 }}>
                            <span className="badge badge-danger">OVERDUE</span>
                          </div>
                        )}
                      </td>
                      <td><StatusBadge status={t.status} /></td>
                      <td>
                        <div className="actions-cell">
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDetailTask(t)}>
                            Details
                          </button>
                          {t.status === 'pending' && (
                            <>
                              <button type="button" className="btn btn-success btn-sm" onClick={() => transition(t.dispatchId, 'accepted')}>Accept</button>
                              <button type="button" className="btn btn-secondary btn-sm" onClick={() => transition(t.dispatchId, 'declined')}>Decline</button>
                            </>
                          )}
                          {t.status === 'accepted' && (
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => transition(t.dispatchId, 'picked_up')}>Mark Picked Up</button>
                          )}
                          {['picked_up', 'delivered'].includes(t.status) && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => {
                                setConfirmTask(t);
                                setProofForm({ proofUrl: '', notes: '' });
                                setModalErr(null);
                              }}
                            >
                              {isOps ? 'Verify Delivery' : 'Submit Proof'}
                            </button>
                          )}
                          {isOps && ['pending', 'accepted', 'picked_up'].includes(t.status) && (
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => transition(t.dispatchId, 'cancelled')}>Cancel</button>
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

      {detailTask && (
        <Modal
          large
          title={`Dispatch #${detailTask.dispatchId} Details`}
          onClose={() => setDetailTask(null)}
          footer={
            <button type="button" className="btn btn-secondary" onClick={() => setDetailTask(null)}>Close</button>
          }
        >
          <div className="grid-2" style={{ marginBottom: 16 }}>
            <div className="card" style={{ padding: 14, background: 'var(--surface-muted)' }}>
              <div className="kv-label" style={{ marginBottom: 6 }}>Collect From (Pickup Location)</div>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>{detailTask.partnerName || '—'}</div>
              <div style={{ fontSize: '0.86rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div><strong>Pickup Area:</strong> {detailTask.pickupArea || '—'}</div>
                <div><strong>Address:</strong> {detailTask.pickupAddress || '—'}</div>
                <div><strong>Contact Person:</strong> {detailTask.pickupContactName || '—'}</div>
                <div><strong>Contact Phone:</strong> {detailTask.pickupContactPhone || '—'}</div>
                {detailTask.pickupDescription && (
                  <div><strong>Item Description:</strong> {detailTask.pickupDescription}</div>
                )}
              </div>
            </div>
            <div className="card" style={{ padding: 14, background: 'var(--surface-muted)' }}>
              <div className="kv-label" style={{ marginBottom: 6 }}>Deliver To (Destination Requirement)</div>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>
                {detailTask.assignedQuantity} {detailTask.unit} · {detailTask.category}
              </div>
              <div style={{ fontSize: '0.86rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div><strong>Delivery Area:</strong> {detailTask.area}</div>
                <div><strong>Urgency:</strong> <UrgencyBadge urgency={detailTask.needUrgency} /></div>
                <div><strong>Assigned Volunteer:</strong> {detailTask.volunteerName} {detailTask.volunteerPhone ? `(${detailTask.volunteerPhone})` : ''}</div>
                <div><strong>Status:</strong> <StatusBadge status={detailTask.status} /></div>
              </div>
            </div>
          </div>

          <div className="kv-grid" style={{ marginBottom: 14 }}>
            <div><div className="kv-label">Planned At</div><div className="kv-val">{formatDateTime(detailTask.plannedAt)}</div></div>
            <div><div className="kv-label">Accepted At</div><div className="kv-val">{formatDateTime(detailTask.acceptedAt)}</div></div>
            <div><div className="kv-label">Picked Up At</div><div className="kv-val">{formatDateTime(detailTask.pickedUpAt)}</div></div>
            <div><div className="kv-label">Delivered At</div><div className="kv-val">{formatDateTime(detailTask.deliveredAt)}</div></div>
            <div style={{ gridColumn: 'span 2' }}>
              <div className="kv-label">Pickup / Delivery Instructions</div>
              <div className="kv-val">{detailTask.deliveryNotes || 'No additional notes provided.'}</div>
            </div>
          </div>
        </Modal>
      )}

      {confirmTask && (
        <Modal
          title={`${isOps ? 'Confirm & Verify' : 'Submit'} Delivery Proof — Dispatch #${confirmTask.dispatchId}`}
          onClose={() => setConfirmTask(null)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setConfirmTask(null)}>Cancel</button>
              <button type="submit" form="proof-form" className="btn btn-primary" disabled={saving}>
                {saving ? 'Submitting…' : isOps ? 'Confirm & Verify' : 'Submit Proof'}
              </button>
            </>
          }
        >
          <ErrorAlert error={modalErr} />
          <form id="proof-form" onSubmit={submitProof} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="field">
              <label>Proof URL or Acknowledgement Reference *</label>
              <input
                required
                placeholder="https://... or ACK-2026-001"
                value={proofForm.proofUrl}
                onChange={(e) => setProofForm({ ...proofForm, proofUrl: e.target.value })}
              />
              <span className="field-hint">Use an http/https link or a plain reference code.</span>
            </div>
            <div className="field">
              <label>Notes</label>
              <textarea
                value={proofForm.notes}
                onChange={(e) => setProofForm({ ...proofForm, notes: e.target.value })}
                placeholder="Recipient confirmation details, condition of items, etc."
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
