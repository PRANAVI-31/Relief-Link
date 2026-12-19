import { useCallback, useEffect, useState } from 'react';
import { partnersApi } from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import { ErrorAlert, LoadingState, StatusBadge, formatBytes, formatDateTime } from '../../components/ui';

const emptyOrg = {
  organizationName: '',
  organizationType: 'NGO',
  organizationDescription: '',
  contactPersonName: '',
  contactEmail: '',
  contactPhone: '',
  websiteUrl: '',
  registrationType: '',
  registrationNumber: '',
  registrationAuthority: '',
  registrationDate: '',
  registrationExpiryDate: '',
  serviceArea: '',
  addressLine: '',
  city: '',
  state: '',
  pincode: '',
};

const DOC_TYPES = [
  'NGO_REGISTRATION_CERTIFICATE',
  'TRUST_DEED',
  'SOCIETY_REGISTRATION_CERTIFICATE',
  'SECTION_8_COMPANY_CERTIFICATE',
  'TAX_EXEMPTION_CERTIFICATE',
  'AUTHORIZATION_LETTER',
  'OTHER_SUPPORTING_DOCUMENT',
];

export function PartnerOrgPage() {
  const toast = useToast();
  const [org, setOrg] = useState(null);
  const [form, setForm] = useState(emptyOrg);
  const [docs, setDocs] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [uploadForm, setUploadForm] = useState({
    documentType: 'NGO_REGISTRATION_CERTIFICATE',
    documentName: '',
    documentNumber: '',
    issuingAuthority: '',
    file: null,
  });
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const p = await partnersApi.me();
      setOrg(p);
      setForm({
        organizationName: p.organizationName || '',
        organizationType: p.organizationType || 'NGO',
        organizationDescription: p.organizationDescription || '',
        contactPersonName: p.contactPersonName || '',
        contactEmail: p.contactEmail || '',
        contactPhone: p.contactPhone || '',
        websiteUrl: p.websiteUrl || '',
        registrationType: p.registrationType || '',
        registrationNumber: p.registrationNumber || '',
        registrationAuthority: p.registrationAuthority || '',
        registrationDate: p.registrationDate || '',
        registrationExpiryDate: p.registrationExpiryDate || '',
        serviceArea: p.serviceArea || '',
        addressLine: p.addressLine || '',
        city: p.city || '',
        state: p.state || '',
        pincode: p.pincode || '',
      });
      const [d, r] = await Promise.all([
        partnersApi.documents(p.partnerId),
        partnersApi.reviews(p.partnerId),
      ]);
      setDocs(d || []);
      setReviews(r || []);
    } catch (err) {
      if (err.status === 404) {
        setOrg(null);
      } else {
        setError(err);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const set = (k) => (e) => setForm((prev) => ({ ...prev, [k]: e.target.value }));

  const saveOrg = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        registrationDate: form.registrationDate || null,
        registrationExpiryDate: form.registrationExpiryDate || null,
        websiteUrl: form.websiteUrl.trim() || null,
        organizationDescription: form.organizationDescription.trim() || null,
        registrationType: form.registrationType.trim() || null,
        registrationNumber: form.registrationNumber.trim() || null,
        registrationAuthority: form.registrationAuthority.trim() || null,
      };
      if (!org) {
        await partnersApi.register(payload);
        toast.success('Partner organization registered and submitted for admin verification.');
      } else {
        await partnersApi.update(org.partnerId, payload);
        toast.success('Organization details updated.');
      }
      load();
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  const uploadDoc = async (e) => {
    e.preventDefault();
    if (!uploadForm.file) return;
    setUploading(true);
    setUploadErr(null);
    try {
      const fd = new FormData();
      fd.append('documentType', uploadForm.documentType);
      if (uploadForm.documentName.trim()) fd.append('documentName', uploadForm.documentName.trim());
      if (uploadForm.documentNumber.trim()) fd.append('documentNumber', uploadForm.documentNumber.trim());
      if (uploadForm.issuingAuthority.trim()) fd.append('issuingAuthority', uploadForm.issuingAuthority.trim());
      fd.append('file', uploadForm.file);
      await partnersApi.uploadDocument(org.partnerId, fd);
      toast.success('Document uploaded securely.');
      setUploadForm({
        documentType: 'NGO_REGISTRATION_CERTIFICATE',
        documentName: '',
        documentNumber: '',
        issuingAuthority: '',
        file: null,
      });
      e.target.reset();
      load();
    } catch (err) {
      setUploadErr(err);
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <LoadingState />;

  const isLocked = org?.verificationStatus === 'VERIFIED';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{org ? org.organizationName : 'Register Partner Organization'}</h1>
          <p className="page-subtitle">
            {org
              ? `Application ${org.applicationNumber} · Upload verification documents (PDF, PNG, JPEG up to 5 MB).`
              : 'Register your NGO, trust, or relief foundation to apply for verification and publish resource offers.'}
          </p>
        </div>
        {org && <StatusBadge status={org.verificationStatus} />}
      </div>

      {org?.verificationStatus === 'NEEDS_CORRECTION' && (
        <div className="alert alert-warning">
          An administrator requested corrections. Update your details below and save to re-submit for review.
        </div>
      )}
      {org?.verificationStatus === 'VERIFIED' && (
        <div className="alert alert-success">
          Your organization is <strong>VERIFIED</strong>. You can now publish resource offers. Contact an admin to edit verified profile details.
        </div>
      )}
      {org?.verificationStatus === 'PENDING' && (
        <div className="alert alert-info">
          Your verification application is pending admin review. Upload supporting documents below to speed up verification.
        </div>
      )}

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header"><h2>Organization Details</h2></div>
        <ErrorAlert error={error} />
        <form onSubmit={saveOrg} className="form-grid">
          <div className="field">
            <label>Organization Name *</label>
            <input required disabled={isLocked} value={form.organizationName} onChange={set('organizationName')} />
          </div>
          <div className="field">
            <label>Organization Type *</label>
            <select disabled={isLocked} value={form.organizationType} onChange={set('organizationType')}>
              <option value="NGO">NGO</option>
              <option value="TRUST">TRUST</option>
              <option value="FOUNDATION">FOUNDATION</option>
              <option value="OTHER">OTHER</option>
            </select>
          </div>
          <div className="field span-2">
            <label>Description</label>
            <textarea disabled={isLocked} value={form.organizationDescription} onChange={set('organizationDescription')} />
          </div>
          <div className="field">
            <label>Contact Person Name *</label>
            <input required disabled={isLocked} value={form.contactPersonName} onChange={set('contactPersonName')} />
          </div>
          <div className="field">
            <label>Contact Email *</label>
            <input type="email" required disabled={isLocked} value={form.contactEmail} onChange={set('contactEmail')} />
          </div>
          <div className="field">
            <label>Contact Phone (7–15 digits) *</label>
            <input required disabled={isLocked} value={form.contactPhone} onChange={set('contactPhone')} />
          </div>
          <div className="field">
            <label>Website URL</label>
            <input disabled={isLocked} value={form.websiteUrl} onChange={set('websiteUrl')} placeholder="https://" />
          </div>
          <div className="field">
            <label>Registration Type</label>
            <input disabled={isLocked} value={form.registrationType} onChange={set('registrationType')} />
          </div>
          <div className="field">
            <label>Registration Number</label>
            <input disabled={isLocked} value={form.registrationNumber} onChange={set('registrationNumber')} />
          </div>
          <div className="field">
            <label>Issuing Authority</label>
            <input disabled={isLocked} value={form.registrationAuthority} onChange={set('registrationAuthority')} />
          </div>
          <div className="field">
            <label>Service Area *</label>
            <input required disabled={isLocked} value={form.serviceArea} onChange={set('serviceArea')} />
          </div>
          <div className="field">
            <label>Registration Date</label>
            <input type="date" disabled={isLocked} value={form.registrationDate} onChange={set('registrationDate')} />
          </div>
          <div className="field">
            <label>Registration Expiry Date</label>
            <input type="date" disabled={isLocked} value={form.registrationExpiryDate} onChange={set('registrationExpiryDate')} />
          </div>
          <div className="field span-2">
            <label>Address Line *</label>
            <input required disabled={isLocked} value={form.addressLine} onChange={set('addressLine')} />
          </div>
          <div className="field">
            <label>City *</label>
            <input required disabled={isLocked} value={form.city} onChange={set('city')} />
          </div>
          <div className="field">
            <label>State *</label>
            <input required disabled={isLocked} value={form.state} onChange={set('state')} />
          </div>
          <div className="field">
            <label>Pincode *</label>
            <input required disabled={isLocked} value={form.pincode} onChange={set('pincode')} />
          </div>
          {!isLocked && (
            <div className="span-2">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : org ? 'Save Changes' : 'Register Organization'}
              </button>
            </div>
          )}
        </form>
      </div>

      {org && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header"><h2>Upload Verification Document</h2></div>
            <ErrorAlert error={uploadErr} />
            <form onSubmit={uploadDoc} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field">
                <label>Document Type *</label>
                <select
                  value={uploadForm.documentType}
                  onChange={(e) => setUploadForm({ ...uploadForm, documentType: e.target.value })}
                >
                  {DOC_TYPES.map((t) => (
                    <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Display Name</label>
                <input
                  value={uploadForm.documentName}
                  onChange={(e) => setUploadForm({ ...uploadForm, documentName: e.target.value })}
                  placeholder="e.g., NGO Certificate 2026"
                />
              </div>
              <div className="field">
                <label>Document Number</label>
                <input
                  value={uploadForm.documentNumber}
                  onChange={(e) => setUploadForm({ ...uploadForm, documentNumber: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Issuing Authority</label>
                <input
                  value={uploadForm.issuingAuthority}
                  onChange={(e) => setUploadForm({ ...uploadForm, issuingAuthority: e.target.value })}
                />
              </div>
              <div className="field">
                <label>File (PDF, PNG, JPEG — max 5 MB) *</label>
                <input
                  type="file"
                  required
                  accept="application/pdf,image/png,image/jpeg"
                  onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files?.[0] || null })}
                />
              </div>
              <div>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  {uploading ? 'Uploading…' : 'Upload Document'}
                </button>
              </div>
            </form>
          </div>

          <div className="card card-flush">
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <h2 style={{ fontSize: '1.05rem' }}>Uploaded Documents ({docs.length})</h2>
            </div>
            {docs.length === 0 ? (
              <div className="empty-state">No documents uploaded yet.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Size</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {docs.map((d) => (
                      <tr key={d.documentId}>
                        <td>
                          <strong>{d.documentName}</strong>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{d.documentType.replace(/_/g, ' ')}</div>
                        </td>
                        <td style={{ fontSize: '0.78rem' }}>{formatBytes(d.fileSize)}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={async () => {
                              try {
                                await partnersApi.downloadDocument(org.partnerId, d.documentId, d.documentName);
                              } catch (err) {
                                toast.error(err.message);
                              }
                            }}
                          >
                            Download
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {reviews.length > 0 && (
        <div className="card card-flush">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <h2 style={{ fontSize: '1.05rem' }}>Verification Review History</h2>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Action</th>
                  <th>Status Change</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((r) => (
                  <tr key={r.reviewId}>
                    <td style={{ fontSize: '0.78rem' }}>{formatDateTime(r.reviewedAt)}</td>
                    <td><span className="badge badge-info">{r.reviewAction}</span></td>
                    <td style={{ fontSize: '0.78rem' }}>{r.previousStatus} → {r.newStatus}</td>
                    <td>{r.reviewRemarks || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
