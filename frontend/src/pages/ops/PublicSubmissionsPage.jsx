import { useCallback, useEffect, useState } from 'react';
import { submissionsApi } from '../../api/endpoints';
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

export function PublicSubmissionsPage() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ status: 'PENDING', urgency: '', category: '', area: '', page: 0 });
  const [reviewing, setReviewing] = useState(null);
  const [reviewForm, setReviewForm] = useState({ status: 'APPROVED', reviewRemarks: '', duplicateOfSubmissionId: '' });
  const [saving, setSaving] = useState(false);
  const [modalErr, setModalErr] = useState(null);

  const load = useCallback(async (f = filters) => {
    setLoading(true);
    setError(null);
    try {
      const res = await submissionsApi.list({
        status: f.status,
        urgency: f.urgency,
        category: f.category,
        area: f.area,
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

  const openReview = (sub) => {
    setReviewing(sub);
    setReviewForm({ status: 'APPROVED', reviewRemarks: '', duplicateOfSubmissionId: '' });
    setModalErr(null);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalErr(null);
    try {
      await submissionsApi.review(reviewing.submissionId, {
        status: reviewForm.status,
        reviewRemarks: reviewForm.reviewRemarks.trim() || null,
        duplicateOfSubmissionId:
          reviewForm.status === 'DUPLICATE' && reviewForm.duplicateOfSubmissionId
            ? Number(reviewForm.duplicateOfSubmissionId)
            : null,
      });
      toast.success(
        reviewForm.status === 'APPROVED'
          ? `Submission #${reviewing.submissionId} approved and converted to a VERIFIED aid need.`
          : `Submission #${reviewing.submissionId} updated to ${reviewForm.status}.`
      );
      setReviewing(null);
      load(filters);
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
          <h1>Public Intake Queue</h1>
          <p className="page-subtitle">
            Review community aid requests. Approving atomically creates a verified Aid Need (duplicate-safe).
          </p>
        </div>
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
            <option value="">All</option>
            <option value="PENDING">PENDING</option>
            <option value="NEEDS_CLARIFICATION">NEEDS CLARIFICATION</option>
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
            <option value="DUPLICATE">DUPLICATE</option>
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
          <label>Category</label>
          <input value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} placeholder="Category" />
        </div>
        <div className="field">
          <label>Area</label>
          <input value={filters.area} onChange={(e) => setFilters({ ...filters, area: e.target.value })} placeholder="Area" />
        </div>
        <button type="submit" className="btn btn-primary">Apply</button>
      </form>

      <ErrorAlert error={error} />

      <div className="card card-flush">
        {loading ? (
          <LoadingState />
        ) : !data?.content?.length ? (
          <EmptyState message="No public submissions found." />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Submitter</th>
                    <th>Category / Qty</th>
                    <th>Area</th>
                    <th>Urgency</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.content.map((s) => (
                    <tr key={s.submissionId}>
                      <td>#{s.submissionId}</td>
                      <td>
                        <div><strong>{s.submitterName}</strong></div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{s.contactNumber}</div>
                      </td>
                      <td>
                        <strong>{s.category}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          {s.quantity} {s.unit}
                          {s.peopleAffected ? ` · ~${s.peopleAffected} people` : ''}
                        </div>
                      </td>
                      <td>{s.area}</td>
                      <td><UrgencyBadge urgency={s.urgency} /></td>
                      <td><StatusBadge status={s.status} /></td>
                      <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{formatDateTime(s.createdAt)}</td>
                      <td>
                        {['PENDING', 'NEEDS_CLARIFICATION'].includes(s.status) ? (
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => openReview(s)}>
                            Review
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {s.reviewedByName || 'Reviewed'}
                          </span>
                        )}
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

      {reviewing && (
        <Modal
          title={`Review Submission #${reviewing.submissionId}`}
          onClose={() => setReviewing(null)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setReviewing(null)}>Cancel</button>
              <button type="submit" form="sub-review-form" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Submit Review'}
              </button>
            </>
          }
        >
          <div className="kv-grid" style={{ marginBottom: 16 }}>
            <div><div className="kv-label">Submitter</div><div className="kv-val">{reviewing.submitterName} ({reviewing.contactNumber})</div></div>
            <div><div className="kv-label">Area</div><div className="kv-val">{reviewing.area}</div></div>
            <div><div className="kv-label">Request</div><div className="kv-val">{reviewing.quantity} {reviewing.unit} of {reviewing.category}</div></div>
            <div><div className="kv-label">Urgency</div><div className="kv-val"><UrgencyBadge urgency={reviewing.urgency} /></div></div>
            {reviewing.description && (
              <div style={{ gridColumn: 'span 2' }}>
                <div className="kv-label">Description</div>
                <div className="kv-val">{reviewing.description}</div>
              </div>
            )}
          </div>
          <ErrorAlert error={modalErr} />
          <form id="sub-review-form" onSubmit={submitReview} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="field">
              <label>Decision *</label>
              <select
                value={reviewForm.status}
                onChange={(e) => setReviewForm({ ...reviewForm, status: e.target.value })}
              >
                <option value="APPROVED">APPROVED (creates VERIFIED Aid Need)</option>
                <option value="NEEDS_CLARIFICATION">NEEDS CLARIFICATION</option>
                <option value="REJECTED">REJECTED</option>
                <option value="DUPLICATE">DUPLICATE</option>
              </select>
            </div>
            {reviewForm.status === 'DUPLICATE' && (
              <div className="field">
                <label>Duplicate Of Submission ID *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={reviewForm.duplicateOfSubmissionId}
                  onChange={(e) => setReviewForm({ ...reviewForm, duplicateOfSubmissionId: e.target.value })}
                />
              </div>
            )}
            <div className="field">
              <label>Review Remarks</label>
              <textarea
                value={reviewForm.reviewRemarks}
                onChange={(e) => setReviewForm({ ...reviewForm, reviewRemarks: e.target.value })}
                placeholder="Notes for audit record"
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
