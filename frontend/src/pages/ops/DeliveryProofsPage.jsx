import { useCallback, useEffect, useState } from 'react';
import { proofsApi } from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import {
  EmptyState,
  ErrorAlert,
  LoadingState,
  Modal,
  Pagination,
  SafeProofLink,
  StatusBadge,
  formatDateTime,
} from '../../components/ui';

export function DeliveryProofsPage() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(0);

  const [reviewing, setReviewing] = useState(null);
  const [form, setForm] = useState({ verificationStatus: 'verified', reviewerNotes: '' });
  const [saving, setSaving] = useState(false);
  const [modalErr, setModalErr] = useState(null);

  const load = useCallback(async (st = status, p = page) => {
    setLoading(true);
    setError(null);
    try {
      const res = await proofsApi.list({ status: st, page: p, size: 15 });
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
      await proofsApi.review(reviewing.proofId, {
        verificationStatus: form.verificationStatus,
        reviewerNotes: form.reviewerNotes.trim() || null,
      });
      toast.success(`Delivery proof #${reviewing.proofId} marked ${form.verificationStatus}.`);
      setReviewing(null);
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
          <h1>Delivery Proofs</h1>
          <p className="page-subtitle">
            Allocations complete and needs become FULFILLED only once verified delivered quantity meets the required quantity.
          </p>
        </div>
      </div>

      <div className="filters-bar">
        <div className="field">
          <label>Status</label>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
            <option value="">All</option>
            <option value="pending">pending</option>
            <option value="verified">verified</option>
            <option value="rejected">rejected</option>
          </select>
        </div>
      </div>

      <ErrorAlert error={error} />

      <div className="card card-flush">
        {loading ? (
          <LoadingState />
        ) : !data?.content?.length ? (
          <EmptyState message="No delivery proofs found." />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Dispatch / Alloc / Need</th>
                    <th>Proof Reference</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th>Reviewed By</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.content.map((p) => (
                    <tr key={p.proofId}>
                      <td>#{p.proofId}</td>
                      <td>
                        Dispatch #{p.dispatchId}
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Alloc #{p.allocationId} · Need #{p.needId}
                        </div>
                      </td>
                      <td><SafeProofLink url={p.proofUrl} /></td>
                      <td><StatusBadge status={p.verificationStatus} /></td>
                      <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{formatDateTime(p.submittedAt)}</td>
                      <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{p.reviewedByName || '—'}</td>
                      <td>
                        {p.verificationStatus === 'pending' ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => {
                              setReviewing(p);
                              setForm({ verificationStatus: 'verified', reviewerNotes: '' });
                              setModalErr(null);
                            }}
                          >
                            Review
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {p.reviewerNotes || 'Done'}
                          </span>
                        )}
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
          title={`Review Delivery Proof #${reviewing.proofId}`}
          onClose={() => setReviewing(null)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setReviewing(null)}>Cancel</button>
              <button type="submit" form="proof-rev-form" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Submit Review'}
              </button>
            </>
          }
        >
          <div style={{ marginBottom: 14 }}>
            <div className="kv-label">Proof Reference</div>
            <div className="kv-val"><SafeProofLink url={reviewing.proofUrl} /></div>
          </div>
          <ErrorAlert error={modalErr} />
          <form id="proof-rev-form" onSubmit={submitReview} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="field">
              <label>Decision *</label>
              <select
                value={form.verificationStatus}
                onChange={(e) => setForm({ ...form, verificationStatus: e.target.value })}
              >
                <option value="verified">verified</option>
                <option value="rejected">rejected (notes required)</option>
              </select>
            </div>
            <div className="field">
              <label>Reviewer Notes {form.verificationStatus === 'rejected' ? '*' : ''}</label>
              <textarea
                required={form.verificationStatus === 'rejected'}
                value={form.reviewerNotes}
                onChange={(e) => setForm({ ...form, reviewerNotes: e.target.value })}
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
