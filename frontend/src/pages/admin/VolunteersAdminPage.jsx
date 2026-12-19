import { useCallback, useEffect, useState } from 'react';
import { volunteersApi } from '../../api/endpoints';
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

function maskId(type, num) {
  if (!num) return null;
  const s = String(num);
  if (s.length <= 4) return s;
  const tail = s.slice(-4);
  return type === 'AADHAAR' ? `XXXX-XXXX-${tail}` : `****${tail}`;
}

export function VolunteersAdminPage() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);

  const [reviewing, setReviewing] = useState(null);
  const [form, setForm] = useState({ verificationStatus: 'APPROVED', reviewRemarks: '' });
  const [saving, setSaving] = useState(false);
  const [modalErr, setModalErr] = useState(null);

  const load = useCallback(async (st = status, p = page) => {
    setLoading(true);
    setError(null);
    try {
      const res = await volunteersApi.listApplications({ status: st, page: p, size: 15 });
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
      await volunteersApi.reviewApplication(reviewing.applicationId, {
        verificationStatus: form.verificationStatus,
        reviewRemarks: form.reviewRemarks.trim() || null,
      });
      toast.success(`Volunteer application #${reviewing.applicationId} marked ${form.verificationStatus}.`);
      setReviewing(null);
      load();
    } catch (err) {
      setModalErr(err);
    } finally {
      setSaving(false);
    }
  };

  const downloadDoc = async (app) => {
    try {
      await volunteersApi.downloadApplicationDocument(app.applicationId, `volunteer-${app.userId}-id`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Volunteer Applications</h1>
          <p className="page-subtitle">
            Review volunteer applications, Aadhaar / ID proof numbers, and uploaded ID documents before approving or rejecting.
          </p>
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
          <LoadingState label="Loading volunteer applications…" />
        ) : !data?.content?.length ? (
          <EmptyState message="No volunteer applications found." />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Applicant</th>
                    <th>ID Proof / Aadhaar</th>
                    <th>City / Skills</th>
                    <th>ID Document</th>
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
                          {a.userEmail} · {a.phoneNumber}
                        </div>
                      </td>
                      <td>
                        {a.idProofNumber ? (
                          <>
                            <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>{a.idProofType || 'ID'}</div>
                            <div style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>
                              {maskId(a.idProofType, a.idProofNumber)}
                            </div>
                          </>
                        ) : (
                          <span className="badge badge-neutral">Not provided</span>
                        )}
                      </td>
                      <td>
                        <div>{[a.city, a.state].filter(Boolean).join(', ') || '—'}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{a.skills || '—'}</div>
                      </td>
                      <td>
                        {a.hasDocument ? (
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadDoc(a)}>
                            Download ID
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
                            setForm({ verificationStatus: 'APPROVED', reviewRemarks: '' });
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
          title={`Volunteer Application #${reviewing.applicationId} — ${reviewing.userName}`}
          onClose={() => setReviewing(null)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setReviewing(null)}>Close</button>
              {reviewing.verificationStatus === 'PENDING' && (
                <button type="submit" form="vol-rev-form" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : 'Submit Decision'}
                </button>
              )}
            </>
          }
        >
          <div className="kv-grid" style={{ marginBottom: 18 }}>
            <div><div className="kv-label">Full Name</div><div className="kv-val">{reviewing.userName}</div></div>
            <div><div className="kv-label">Email</div><div className="kv-val">{reviewing.userEmail}</div></div>
            <div><div className="kv-label">Phone</div><div className="kv-val">{reviewing.phoneNumber}</div></div>
            <div><div className="kv-label">Status</div><div className="kv-val"><StatusBadge status={reviewing.verificationStatus} /></div></div>
            <div><div className="kv-label">ID Proof Type</div><div className="kv-val">{reviewing.idProofType || 'Not provided'}</div></div>
            <div>
              <div className="kv-label">ID Proof / Aadhaar Number</div>
              <div className="kv-val" style={{ fontFamily: 'monospace', fontWeight: 700 }}>
                {reviewing.idProofNumber || 'Not provided'}
              </div>
            </div>
            <div><div className="kv-label">Age</div><div className="kv-val">{reviewing.age ?? '—'}</div></div>
            <div><div className="kv-label">Emergency Contact</div><div className="kv-val">{reviewing.emergencyContact || '—'}</div></div>
            <div><div className="kv-label">City / State</div><div className="kv-val">{[reviewing.city, reviewing.state].filter(Boolean).join(', ') || '—'}</div></div>
            <div><div className="kv-label">Availability Schedule</div><div className="kv-val">{reviewing.availability || '—'}</div></div>
            <div style={{ gridColumn: 'span 2' }}><div className="kv-label">Address</div><div className="kv-val">{reviewing.address || '—'}</div></div>
            <div style={{ gridColumn: 'span 2' }}><div className="kv-label">Skills</div><div className="kv-val">{reviewing.skills || '—'}</div></div>
            <div style={{ gridColumn: 'span 2' }}><div className="kv-label">Experience</div><div className="kv-val">{reviewing.experience || '—'}</div></div>
            <div style={{ gridColumn: 'span 2' }}>
              <div className="kv-label">Uploaded ID Verification Document</div>
              <div className="kv-val" style={{ marginTop: 6 }}>
                {reviewing.hasDocument ? (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadDoc(reviewing)}>
                    Download ID Document
                  </button>
                ) : (
                  <span style={{ color: 'var(--text-muted)' }}>No ID document uploaded.</span>
                )}
              </div>
            </div>
          </div>

          <ErrorAlert error={modalErr} />
          {reviewing.verificationStatus === 'PENDING' ? (
            <form id="vol-rev-form" onSubmit={submitReview} style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid var(--border)', paddingTop: 14 }}>
              <div className="field">
                <label>Decision *</label>
                <select
                  value={form.verificationStatus}
                  onChange={(e) => setForm({ ...form, verificationStatus: e.target.value })}
                >
                  <option value="APPROVED">APPROVED (activates volunteer account)</option>
                  <option value="REJECTED">REJECTED (blocks account, remarks required)</option>
                </select>
              </div>
              <div className="field">
                <label>Remarks {form.verificationStatus === 'REJECTED' ? '*' : ''}</label>
                <textarea
                  required={form.verificationStatus === 'REJECTED'}
                  value={form.reviewRemarks}
                  onChange={(e) => setForm({ ...form, reviewRemarks: e.target.value })}
                />
              </div>
            </form>
          ) : reviewing.reviewRemarks ? (
            <div className="alert alert-info"><strong>Review Remarks:</strong> {reviewing.reviewRemarks}</div>
          ) : null}
        </Modal>
      )}
    </div>
  );
}
