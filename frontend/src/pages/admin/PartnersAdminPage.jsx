import { useCallback, useEffect, useState } from 'react';
import { partnersApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  EmptyState,
  ErrorAlert,
  LoadingState,
  Modal,
  Pagination,
  StatusBadge,
  formatBytes,
  formatDateTime,
} from '../../components/ui';

export function PartnersAdminPage() {
  const { hasRole } = useAuth();
  const isAdmin = hasRole('ADMIN');
  const toast = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ status: '', type: '', city: '', q: '', page: 0 });

  const [selected, setSelected] = useState(null);
  const [docs, setDocs] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [reviewForm, setReviewForm] = useState({ reviewAction: 'APPROVE', reviewRemarks: '' });
  const [saving, setSaving] = useState(false);
  const [modalErr, setModalErr] = useState(null);

  const load = useCallback(async (f = filters) => {
    setLoading(true);
    setError(null);
    try {
      const res = await partnersApi.list({
        status: f.status,
        type: f.type,
        city: f.city,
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

  const openDetail = async (partner) => {
    setSelected(partner);
    setModalErr(null);
    setReviewForm({ reviewAction: 'APPROVE', reviewRemarks: '' });
    if (!isAdmin) return;
    setDetailLoading(true);
    try {
      const [d, r] = await Promise.all([
        partnersApi.documents(partner.partnerId),
        partnersApi.reviews(partner.partnerId),
      ]);
      setDocs(d || []);
      setReviews(r || []);
    } catch (err) {
      setModalErr(err);
    } finally {
      setDetailLoading(false);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalErr(null);
    try {
      await partnersApi.review(selected.partnerId, {
        reviewAction: reviewForm.reviewAction,
        reviewRemarks: reviewForm.reviewRemarks.trim() || null,
      });
      toast.success(`Partner "${selected.organizationName}" reviewed (${reviewForm.reviewAction}).`);
      setSelected(null);
      load(filters);
    } catch (err) {
      setModalErr(err);
    } finally {
      setSaving(false);
    }
  };

  const downloadDoc = async (doc) => {
    try {
      await partnersApi.downloadDocument(selected.partnerId, doc.documentId, doc.documentName);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Partner Organizations</h1>
          <p className="page-subtitle">
            Verify organizations, download uploaded registration documents, and review status history.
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
            <option value="VERIFIED">VERIFIED</option>
            <option value="NEEDS_CORRECTION">NEEDS CORRECTION</option>
            <option value="REJECTED">REJECTED</option>
          </select>
        </div>
        <div className="field">
          <label>Type</label>
          <select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
            <option value="">All</option>
            <option value="NGO">NGO</option>
            <option value="TRUST">TRUST</option>
            <option value="FOUNDATION">FOUNDATION</option>
            <option value="OTHER">OTHER</option>
          </select>
        </div>
        <div className="field">
          <label>City</label>
          <input value={filters.city} onChange={(e) => setFilters({ ...filters, city: e.target.value })} />
        </div>
        <div className="field">
          <label>Search</label>
          <input value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} placeholder="Name / App #" />
        </div>
        <button type="submit" className="btn btn-primary">Apply</button>
      </form>

      <ErrorAlert error={error} />

      <div className="card card-flush">
        {loading ? (
          <LoadingState />
        ) : !data?.content?.length ? (
          <EmptyState message="No partner organizations found." />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Application #</th>
                    <th>Organization</th>
                    <th>Registration ID</th>
                    <th>Documents</th>
                    <th>Contact</th>
                    <th>City / Service Area</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.content.map((p) => (
                    <tr key={p.partnerId}>
                      <td style={{ fontSize: '0.8rem', fontWeight: 600 }}>{p.applicationNumber}</td>
                      <td>
                        <strong>{p.organizationName}</strong>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {p.organizationType} · ID #{p.partnerId}
                        </div>
                      </td>
                      <td>
                        {p.registrationNumber ? (
                          <>
                            <div style={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '0.82rem' }}>
                              {p.registrationNumber}
                            </div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                              {p.registrationType || p.registrationAuthority || 'Registered'}
                            </div>
                          </>
                        ) : (
                          <span className="badge badge-neutral">Not provided</span>
                        )}
                      </td>
                      <td>
                        {p.documentCount > 0 ? (
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => openDetail(p)}>
                            {p.documentCount} Doc{p.documentCount > 1 ? 's' : ''}
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>0 Docs</span>
                        )}
                      </td>
                      <td>
                        <div>{p.contactPersonName}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{p.contactEmail}</div>
                      </td>
                      <td>
                        <div>{p.city}, {p.state}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{p.serviceArea}</div>
                      </td>
                      <td><StatusBadge status={p.verificationStatus} /></td>
                      <td>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => openDetail(p)}>
                          {isAdmin ? 'Inspect / Review' : 'View'}
                        </button>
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

      {selected && (
        <Modal
          large
          title={`${selected.organizationName} (${selected.applicationNumber})`}
          onClose={() => setSelected(null)}
        >
          <ErrorAlert error={modalErr} />
          <div className="kv-grid" style={{ marginBottom: 18 }}>
            <div><div className="kv-label">Status</div><div className="kv-val"><StatusBadge status={selected.verificationStatus} /></div></div>
            <div><div className="kv-label">Type</div><div className="kv-val">{selected.organizationType}</div></div>
            <div><div className="kv-label">Contact</div><div className="kv-val">{selected.contactPersonName} · {selected.contactEmail} · {selected.contactPhone}</div></div>
            <div><div className="kv-label">Location</div><div className="kv-val">{selected.addressLine}, {selected.city}, {selected.state} {selected.pincode}</div></div>
            <div><div className="kv-label">Service Area</div><div className="kv-val">{selected.serviceArea}</div></div>
            <div><div className="kv-label">Registration #</div><div className="kv-val" style={{ fontFamily: 'monospace' }}>{selected.registrationNumber || 'Not provided'}</div></div>
            <div><div className="kv-label">Registration Type / Authority</div><div className="kv-val">{[selected.registrationType, selected.registrationAuthority].filter(Boolean).join(' · ') || '—'}</div></div>
            <div><div className="kv-label">Registration Dates</div><div className="kv-val">{selected.registrationDate || '—'} → {selected.registrationExpiryDate || '—'}</div></div>
            <div><div className="kv-label">Website</div><div className="kv-val">{selected.websiteUrl || '—'}</div></div>
            {selected.organizationDescription && (
              <div style={{ gridColumn: 'span 2' }}>
                <div className="kv-label">Description</div>
                <div className="kv-val">{selected.organizationDescription}</div>
              </div>
            )}
          </div>

          {isAdmin && (
            <>
              {detailLoading ? (
                <LoadingState label="Loading documents and review history…" />
              ) : (
                <>
                  <h3 style={{ fontSize: '0.96rem', marginBottom: 8 }}>Uploaded Documents</h3>
                  {docs.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 16 }}>No documents uploaded yet.</p>
                  ) : (
                    <div className="table-wrap" style={{ marginBottom: 18, border: '1px solid var(--border)', borderRadius: 8 }}>
                      <table>
                        <thead>
                          <tr>
                            <th>Document</th>
                            <th>Type</th>
                            <th>Doc Number / Authority</th>
                            <th>Size</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {docs.map((d) => (
                            <tr key={d.documentId}>
                              <td><strong>{d.documentName}</strong></td>
                              <td style={{ fontSize: '0.78rem' }}>{d.documentType.replace(/_/g, ' ')}</td>
                              <td style={{ fontSize: '0.78rem' }}>
                                {[d.documentNumber, d.issuingAuthority].filter(Boolean).join(' · ') || '—'}
                              </td>
                              <td style={{ fontSize: '0.78rem' }}>{formatBytes(d.fileSize)}</td>
                              <td>
                                <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadDoc(d)}>
                                  Download
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {reviews.length > 0 && (
                    <>
                      <h3 style={{ fontSize: '0.96rem', marginBottom: 8 }}>Review History</h3>
                      <div className="table-wrap" style={{ marginBottom: 18, border: '1px solid var(--border)', borderRadius: 8 }}>
                        <table>
                          <thead>
                            <tr>
                              <th>Date</th>
                              <th>Admin</th>
                              <th>Action</th>
                              <th>Transition</th>
                              <th>Remarks</th>
                            </tr>
                          </thead>
                          <tbody>
                            {reviews.map((r) => (
                              <tr key={r.reviewId}>
                                <td style={{ fontSize: '0.78rem' }}>{formatDateTime(r.reviewedAt)}</td>
                                <td>{r.adminName}</td>
                                <td><span className="badge badge-info">{r.reviewAction}</span></td>
                                <td style={{ fontSize: '0.78rem' }}>{r.previousStatus} → {r.newStatus}</td>
                                <td style={{ fontSize: '0.8rem' }}>{r.reviewRemarks || '—'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </>
              )}

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <h3 style={{ fontSize: '0.98rem', marginBottom: 10 }}>Submit Verification Decision</h3>
                <form onSubmit={submitReview} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="field">
                    <label>Review Action *</label>
                    <select
                      value={reviewForm.reviewAction}
                      onChange={(e) => setReviewForm({ ...reviewForm, reviewAction: e.target.value })}
                    >
                      <option value="APPROVE">APPROVE (sets VERIFIED)</option>
                      <option value="REQUEST_CORRECTION">REQUEST CORRECTION (remarks required)</option>
                      <option value="REJECT">REJECT (remarks required)</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Remarks {reviewForm.reviewAction !== 'APPROVE' ? '*' : ''}</label>
                    <textarea
                      required={reviewForm.reviewAction !== 'APPROVE'}
                      value={reviewForm.reviewRemarks}
                      onChange={(e) => setReviewForm({ ...reviewForm, reviewRemarks: e.target.value })}
                    />
                  </div>
                  <div>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving ? 'Submitting…' : 'Submit Decision'}
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
