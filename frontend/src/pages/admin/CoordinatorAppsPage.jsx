import { useCallback, useEffect, useState } from 'react';
import { coordinatorsApi } from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import {
  EmptyState,
  ErrorAlert,
  LoadingState,
  Modal,
  Pagination,
  StatusBadge,
  formatDateTime,
} from '../../components/ui';

export function CoordinatorAppsPage() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('PENDING');
  const [page, setPage] = useState(0);

  const [reviewing, setReviewing] = useState(null);
  const [form, setForm] = useState({ verificationStatus: 'APPROVED', reviewRemarks: '', assignedServiceArea: '' });
  const [regionDraft, setRegionDraft] = useState('');
  const [regionSaving, setRegionSaving] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalErr, setModalErr] = useState(null);

  const load = useCallback(async (st = status, p = page) => {
    setLoading(true);
    setError(null);
    try {
      const res = await coordinatorsApi.listApplications({ status: st, page: p, size: 15 });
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

  const submitReview = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalErr(null);
    try {
      await coordinatorsApi.reviewApplication(reviewing.applicationId, {
        verificationStatus: form.verificationStatus,
        reviewRemarks: form.reviewRemarks.trim() || null,
        assignedServiceArea:
          form.verificationStatus === 'APPROVED' && form.assignedServiceArea.trim()
            ? form.assignedServiceArea.trim()
            : null,
      });
      toast.success(`Application #${reviewing.applicationId} marked ${form.verificationStatus}.`);
      setReviewing(null);
      load();
    } catch (err) {
      setModalErr(err);
    } finally {
      setSaving(false);
    }
  };

  const updateRegion = async (e) => {
    e.preventDefault();
    if (!regionDraft.trim()) return;
    setRegionSaving(true);
    setModalErr(null);
    try {
      const updated = await coordinatorsApi.assignRegion(reviewing.applicationId, regionDraft.trim());
      setReviewing(updated);
      toast.success(`Assigned region updated to "${regionDraft.trim()}".`);
      load();
    } catch (err) {
      setModalErr(err);
    } finally {
      setRegionSaving(false);
    }
  };

  const downloadDoc = async (app) => {
    try {
      await coordinatorsApi.downloadApplicationDocument(app.applicationId, `coordinator-${app.userId}-doc`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Coordinator Applications</h1>
          <p className="page-subtitle">Inspect submitted coordinator details and verification documents before approving or rejecting.</p>
        </div>
      </div>

      <div className="filters-bar">
        <div className="field">
          <label>Status</label>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
            <option value="">All</option>
            <option value="PENDING">PENDING</option>
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
          </select>
        </div>
      </div>

      <ErrorAlert error={error} />

      <div className="card card-flush">
        {loading ? (
          <LoadingState />
        ) : !data?.content?.length ? (
          <EmptyState message="No coordinator applications found." />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Applicant</th>
                    <th>Organization / Area</th>
                    <th>Reg. / Employee ID</th>
                    <th>Document</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.content.map((a) => (
                    <tr key={a.applicationId}>
                      <td>#{a.applicationId}</td>
                      <td>
                        <strong>{a.userName}</strong>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {a.userEmail} {a.phoneNumber ? `· ${a.phoneNumber}` : ''}
                        </div>
                      </td>
                      <td>
                        <div><strong>{a.organizationName || '—'}</strong></div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {[a.designation, a.serviceArea].filter(Boolean).join(' · ') || '—'}
                        </div>
                      </td>
                      <td>
                        {a.registrationNumber ? (
                          <span style={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '0.82rem' }}>
                            {a.registrationNumber}
                          </span>
                        ) : (
                          <span className="badge badge-neutral">Not provided</span>
                        )}
                      </td>
                      <td>
                        {a.hasDocument ? (
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadDoc(a)}>
                            Download Doc
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>None uploaded</span>
                        )}
                      </td>
                      <td><StatusBadge status={a.verificationStatus} /></td>
                      <td style={{ fontSize: '0.78rem' }}>{formatDateTime(a.submittedAt)}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setReviewing(a);
                            setForm({
                              verificationStatus: 'APPROVED',
                              reviewRemarks: '',
                              assignedServiceArea: a.serviceArea || '',
                            });
                            setRegionDraft(a.serviceArea || '');
                            setModalErr(null);
                          }}
                        >
                          {a.verificationStatus === 'PENDING' ? 'Inspect & Review' : 'View'}
                        </button>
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

      {reviewing && (
        <Modal
          large
          title={`Coordinator Application #${reviewing.applicationId} — ${reviewing.userName}`}
          onClose={() => setReviewing(null)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setReviewing(null)}>Close</button>
              {reviewing.verificationStatus === 'PENDING' && (
                <button type="submit" form="coord-rev-form" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : 'Submit Decision'}
                </button>
              )}
            </>
          }
        >
          <div className="kv-grid" style={{ marginBottom: 16 }}>
            <div><div className="kv-label">Full Name</div><div className="kv-val">{reviewing.userName}</div></div>
            <div><div className="kv-label">Email</div><div className="kv-val">{reviewing.userEmail}</div></div>
            <div><div className="kv-label">Phone</div><div className="kv-val">{reviewing.phoneNumber || '—'}</div></div>
            <div><div className="kv-label">Status</div><div className="kv-val"><StatusBadge status={reviewing.verificationStatus} /></div></div>
            <div><div className="kv-label">Organization</div><div className="kv-val">{reviewing.organizationName || '—'}</div></div>
            <div><div className="kv-label">Designation</div><div className="kv-val">{reviewing.designation || '—'}</div></div>
            <div><div className="kv-label">Registration / Employee ID</div><div className="kv-val">{reviewing.registrationNumber || '—'}</div></div>
            <div><div className="kv-label">Service Area</div><div className="kv-val">{reviewing.serviceArea || '—'}</div></div>
            <div style={{ gridColumn: 'span 2' }}>
              <div className="kv-label">Verification Document</div>
              <div className="kv-val" style={{ marginTop: 6 }}>
                {reviewing.hasDocument ? (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadDoc(reviewing)}>
                    Download Uploaded Document
                  </button>
                ) : (
                  <span style={{ color: 'var(--text-muted)' }}>No document uploaded.</span>
                )}
              </div>
            </div>
          </div>

          <ErrorAlert error={modalErr} />
          {reviewing.verificationStatus === 'PENDING' ? (
            <form id="coord-rev-form" onSubmit={submitReview} style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid var(--border)', paddingTop: 14 }}>
              <div className="field">
                <label>Decision *</label>
                <select
                  value={form.verificationStatus}
                  onChange={(e) => setForm({ ...form, verificationStatus: e.target.value })}
                >
                  <option value="APPROVED">APPROVED (activates coordinator account)</option>
                  <option value="REJECTED">REJECTED (blocks account, remarks required)</option>
                </select>
              </div>
              {form.verificationStatus === 'APPROVED' && (
                <div className="field">
                  <label>Assigned Region / Service Area</label>
                  <input
                    value={form.assignedServiceArea}
                    onChange={(e) => setForm({ ...form, assignedServiceArea: e.target.value })}
                    placeholder="e.g., Central District / Zone A"
                  />
                  <span className="field-hint">Confirm or override the coordinator&apos;s assigned region.</span>
                </div>
              )}
              <div className="field">
                <label>Remarks {form.verificationStatus === 'REJECTED' ? '*' : ''}</label>
                <textarea
                  required={form.verificationStatus === 'REJECTED'}
                  value={form.reviewRemarks}
                  onChange={(e) => setForm({ ...form, reviewRemarks: e.target.value })}
                />
              </div>
            </form>
          ) : (
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
              {reviewing.reviewRemarks && (
                <div className="alert alert-info"><strong>Review Remarks:</strong> {reviewing.reviewRemarks}</div>
              )}
              {reviewing.verificationStatus === 'APPROVED' && (
                <form onSubmit={updateRegion} className="actions-cell" style={{ alignItems: 'flex-end' }}>
                  <div className="field" style={{ flex: 1, minWidth: 220 }}>
                    <label>Reassign Official Region / Service Area</label>
                    <input
                      required
                      value={regionDraft}
                      onChange={(e) => setRegionDraft(e.target.value)}
                      placeholder="e.g., North District"
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={regionSaving}>
                    {regionSaving ? 'Saving…' : 'Update Region'}
                  </button>
                </form>
              )}
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
