import { useEffect, useState } from 'react';
import { coordinatorsApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ErrorAlert, LoadingState, RoleBadge, StatusBadge, formatDateTime } from '../../components/ui';

const emptyForm = {
  phoneNumber: '',
  organizationName: '',
  designation: '',
  registrationNumber: '',
  serviceArea: '',
  documentReference: '',
};

export function CoordinatorProfilePage() {
  const { user, hasRole } = useAuth();
  const isCoordinator = hasRole('COORDINATOR');
  const toast = useToast();
  const [form, setForm] = useState(emptyForm);
  const [verificationApp, setVerificationApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submittingApp, setSubmittingApp] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const tasks = [
      coordinatorsApi.getProfile().catch((err) => (err.status === 404 ? null : Promise.reject(err))),
    ];
    if (isCoordinator) {
      tasks.push(
        coordinatorsApi.myApplication().catch((err) => (err.status === 404 ? null : Promise.reject(err)))
      );
    }
    Promise.all(tasks)
      .then(([p, app]) => {
        if (!active) return;
        if (p) {
          setForm({
            phoneNumber: p.phoneNumber || user?.phoneNumber || '',
            organizationName: p.organizationName || '',
            designation: p.designation || '',
            registrationNumber: p.registrationNumber || '',
            serviceArea: p.serviceArea || '',
            documentReference: p.documentReference || '',
          });
        } else {
          setForm((prev) => ({ ...prev, phoneNumber: prev.phoneNumber || user?.phoneNumber || '' }));
        }
        if (isCoordinator) setVerificationApp(app || null);
      })
      .catch((err) => {
        if (active) setError(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [isCoordinator]);

  const set = (k) => (e) => setForm((prev) => ({ ...prev, [k]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await coordinatorsApi.saveProfile(form);
      toast.success('Coordinator profile saved.');
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  const submitVerification = async () => {
    setSubmittingApp(true);
    try {
      const app = await coordinatorsApi.submitApplication();
      setVerificationApp(app);
      toast.success('Coordinator verification application submitted for admin review.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingApp(false);
    }
  };

  if (loading) return <LoadingState />;

  return (
    <div style={{ maxWidth: 740 }}>
      <div className="page-header">
        <div>
          <h1>My Coordinator Profile</h1>
          <p className="page-subtitle">Your account information, field operations details, and assigned service area.</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <h2>Account Details</h2>
          <RoleBadge role={user?.role} />
        </div>
        <div className="kv-grid">
          <div><div className="kv-label">Full Name</div><div className="kv-val">{user?.fullName || '—'}</div></div>
          <div><div className="kv-label">Email</div><div className="kv-val">{user?.email || '—'}</div></div>
          <div><div className="kv-label">Phone Number</div><div className="kv-val">{user?.phoneNumber || '—'}</div></div>
          <div><div className="kv-label">Account Status</div><div className="kv-val"><StatusBadge status={user?.accountStatus} /></div></div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header"><h2>Coordinator Profile Details</h2></div>
        <ErrorAlert error={error} />
        <form onSubmit={onSubmit} className="form-grid">
          <div className="field">
            <label>Phone Number</label>
            <input value={form.phoneNumber} onChange={set('phoneNumber')} placeholder="9000000002" />
          </div>
          <div className="field">
            <label>Organization Name</label>
            <input value={form.organizationName} onChange={set('organizationName')} />
          </div>
          <div className="field">
            <label>Designation</label>
            <input value={form.designation} onChange={set('designation')} />
          </div>
          <div className="field">
            <label>Registration Number</label>
            <input value={form.registrationNumber} onChange={set('registrationNumber')} />
          </div>
          <div className="field">
            <label>Assigned Region / Service Area</label>
            <input
              value={form.serviceArea}
              onChange={set('serviceArea')}
              disabled={verificationApp?.verificationStatus === 'APPROVED'}
            />
            {verificationApp?.verificationStatus === 'APPROVED' && (
              <span className="field-hint">Official region is assigned and managed by the Administrator.</span>
            )}
          </div>
          <div className="field">
            <label>Document Reference</label>
            <input value={form.documentReference} onChange={set('documentReference')} />
          </div>
          <div className="span-2">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>

      {isCoordinator && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2>Verification Status</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                Submit your coordinator account for administrator verification.
              </p>
            </div>
          </div>
          {verificationApp ? (
            <div className="kv-grid">
              <div><div className="kv-label">Status</div><div className="kv-val"><StatusBadge status={verificationApp.verificationStatus} /></div></div>
              <div><div className="kv-label">Submitted At</div><div className="kv-val">{formatDateTime(verificationApp.submittedAt)}</div></div>
              {verificationApp.reviewRemarks && (
                <div style={{ gridColumn: 'span 2' }}>
                  <div className="kv-label">Admin Remarks</div>
                  <div className="kv-val">{verificationApp.reviewRemarks}</div>
                </div>
              )}
            </div>
          ) : (
            <button type="button" className="btn btn-primary" disabled={submittingApp} onClick={submitVerification}>
              {submittingApp ? 'Submitting…' : 'Submit Verification Application'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
