import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ErrorAlert } from '../../components/ui';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    role: 'VOLUNTEER',
    // Coordinator details
    organizationName: '',
    designation: '',
    registrationNumber: '',
    serviceArea: '',
    // Volunteer details
    age: '',
    address: '',
    city: '',
    state: '',
    skills: '',
    availability: '',
    experience: '',
    emergencyContact: '',
    idProofType: 'AADHAAR',
    idProofNumber: '',
  });
  const [documentFile, setDocumentFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [pendingResult, setPendingResult] = useState(null);

  const set = (k) => (e) => setForm((prev) => ({ ...prev, [k]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      let res;
      if (form.role === 'COORDINATOR' || form.role === 'VOLUNTEER') {
        const fd = new FormData();
        fd.append('fullName', form.fullName.trim());
        fd.append('email', form.email.trim());
        fd.append('phoneNumber', form.phoneNumber.trim());
        fd.append('password', form.password);
        fd.append('role', form.role);

        if (form.role === 'COORDINATOR') {
          fd.append('organizationName', form.organizationName.trim());
          fd.append('designation', form.designation.trim());
          if (form.registrationNumber.trim()) fd.append('registrationNumber', form.registrationNumber.trim());
          fd.append('serviceArea', form.serviceArea.trim());
        } else {
          fd.append('age', form.age);
          if (form.address.trim()) fd.append('address', form.address.trim());
          fd.append('city', form.city.trim());
          fd.append('state', form.state.trim());
          fd.append('skills', form.skills.trim());
          if (form.availability.trim()) fd.append('availability', form.availability.trim());
          if (form.experience.trim()) fd.append('experience', form.experience.trim());
          fd.append('emergencyContact', form.emergencyContact.trim());
          fd.append('idProofType', form.idProofType);
          fd.append('idProofNumber', form.idProofNumber.trim());
        }
        if (documentFile) {
          fd.append('document', documentFile);
        }
        res = await register(fd);
      } else {
        res = await register({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phoneNumber: form.phoneNumber.trim(),
          password: form.password,
          role: form.role,
        });
      }

      if (res.approvalRequired || !res.token) {
        setPendingResult(res);
      } else if (res.user?.role === 'PARTNER') {
        navigate('/partner/organization', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (pendingResult) {
    return (
      <div className="auth-wrap auth-wrap-wide">
        <div className="auth-card">
          <h1>Verification Application Submitted</h1>
          <div className="alert alert-success" style={{ marginTop: 14 }}>
            <strong>Submitted for Admin review!</strong>
            <div style={{ marginTop: 6 }}>{pendingResult.message}</div>
          </div>
          <div className="kv-grid" style={{ marginBottom: 20 }}>
            <div><div className="kv-label">Name</div><div className="kv-val">{pendingResult.user?.fullName}</div></div>
            <div><div className="kv-label">Email</div><div className="kv-val">{pendingResult.user?.email}</div></div>
            <div><div className="kv-label">Role</div><div className="kv-val">{pendingResult.user?.role}</div></div>
            <div><div className="kv-label">Account Status</div><div className="kv-val">{pendingResult.user?.accountStatus} (Pending Approval)</div></div>
          </div>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 18 }}>
            An administrator will review your profile details and uploaded verification document. You can sign in once approved.
          </p>
          <div className="header-actions">
            <Link to="/login" className="btn btn-primary">Go to Sign In</Link>
            <Link to="/" className="btn btn-secondary">Back to Home</Link>
          </div>
        </div>
      </div>
    );
  }

  const isCoordinator = form.role === 'COORDINATOR';
  const isVolunteer = form.role === 'VOLUNTEER';

  return (
    <div style={{ maxWidth: 740, margin: '24px auto' }}>
      <div className="auth-card">
        <h1>Create an Account &amp; Submit Verification</h1>
        <p className="page-subtitle" style={{ marginBottom: 16 }}>
          Join ReliefLink as a volunteer, coordinator, or relief partner organization.
        </p>

        <div className="alert alert-info" style={{ fontSize: '0.82rem' }}>
          <strong>Verification Process:</strong>
          <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
            <li><strong>Volunteers &amp; Coordinators</strong> submit full details and an ID/authorization document right here. Accounts stay inactive until approved by an Admin.</li>
            <li><strong>Partners</strong> register here, then immediately complete organization details and document uploads in the next step before publishing offers.</li>
          </ul>
        </div>

        <ErrorAlert error={error} />

        <form onSubmit={onSubmit} className="form-grid">
          <div className="field span-2">
            <label htmlFor="reg-role">Account Role *</label>
            <select
              id="reg-role"
              value={form.role}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, role: e.target.value }));
                setDocumentFile(null);
              }}
            >
              <option value="VOLUNTEER">VOLUNTEER — Submit details &amp; ID proof for Admin approval</option>
              <option value="COORDINATOR">COORDINATOR — Submit credentials &amp; authorization doc for Admin approval</option>
              <option value="PARTNER">PARTNER — Next step: Register organization &amp; upload documents</option>
            </select>
          </div>

          <div className="span-2" style={{ borderTop: '1px solid var(--border)', paddingTop: 10, fontWeight: 600, fontSize: '0.9rem', color: 'var(--slate)' }}>
            Account Details
          </div>

          <div className="field">
            <label htmlFor="reg-name">Full Name *</label>
            <input id="reg-name" required value={form.fullName} onChange={set('fullName')} />
          </div>
          <div className="field">
            <label htmlFor="reg-email">Email *</label>
            <input id="reg-email" type="email" required value={form.email} onChange={set('email')} />
          </div>
          <div className="field">
            <label htmlFor="reg-phone">Phone Number (7–15 digits) *</label>
            <input id="reg-phone" required placeholder="9876543210" value={form.phoneNumber} onChange={set('phoneNumber')} />
          </div>
          <div className="field">
            <label htmlFor="reg-pass">Password (min 8 characters) *</label>
            <input id="reg-pass" type="password" minLength={8} required value={form.password} onChange={set('password')} />
          </div>

          {isCoordinator && (
            <>
              <div className="span-2" style={{ borderTop: '1px solid var(--border)', paddingTop: 10, fontWeight: 600, fontSize: '0.9rem', color: 'var(--slate)' }}>
                Coordinator Details &amp; Verification Document
              </div>
              <div className="field">
                <label htmlFor="reg-org">Organization / Agency Name *</label>
                <input id="reg-org" required placeholder="e.g., ReliefLink Field Ops" value={form.organizationName} onChange={set('organizationName')} />
              </div>
              <div className="field">
                <label htmlFor="reg-desig">Designation / Role Title *</label>
                <input id="reg-desig" required placeholder="e.g., District Coordinator" value={form.designation} onChange={set('designation')} />
              </div>
              <div className="field">
                <label htmlFor="reg-regno">Registration / Employee ID</label>
                <input id="reg-regno" placeholder="Optional official ID number" value={form.registrationNumber} onChange={set('registrationNumber')} />
              </div>
              <div className="field">
                <label htmlFor="reg-sarea">Service Area / District *</label>
                <input id="reg-sarea" required placeholder="e.g., Central District" value={form.serviceArea} onChange={set('serviceArea')} />
              </div>
              <div className="field span-2">
                <label htmlFor="reg-coord-doc">Verification Document (ID / Authorization Letter — PDF, PNG, JPEG, max 5 MB) *</label>
                <input
                  id="reg-coord-doc"
                  type="file"
                  required
                  accept="application/pdf,image/png,image/jpeg"
                  onChange={(e) => setDocumentFile(e.target.files?.[0] || null)}
                />
                <span className="field-hint">Reviewed only by Administrators to verify your coordinator authority.</span>
              </div>
            </>
          )}

          {isVolunteer && (
            <>
              <div className="span-2" style={{ borderTop: '1px solid var(--border)', paddingTop: 10, fontWeight: 600, fontSize: '0.9rem', color: 'var(--slate)' }}>
                Volunteer Details &amp; ID Verification Document
              </div>
              <div className="field">
                <label htmlFor="reg-age">Age (18–100) *</label>
                <input id="reg-age" type="number" min="18" max="100" required value={form.age} onChange={set('age')} />
              </div>
              <div className="field">
                <label htmlFor="reg-emg">Emergency Contact (7–15 digits) *</label>
                <input id="reg-emg" required placeholder="9876543211" value={form.emergencyContact} onChange={set('emergencyContact')} />
              </div>
              <div className="field">
                <label htmlFor="reg-city">City *</label>
                <input id="reg-city" required value={form.city} onChange={set('city')} />
              </div>
              <div className="field">
                <label htmlFor="reg-state">State *</label>
                <input id="reg-state" required value={form.state} onChange={set('state')} />
              </div>
              <div className="field span-2">
                <label htmlFor="reg-addr">Address</label>
                <input id="reg-addr" placeholder="Residential or pickup base address" value={form.address} onChange={set('address')} />
              </div>
              <div className="field">
                <label htmlFor="reg-avail">Availability Schedule</label>
                <input id="reg-avail" placeholder="e.g., Weekdays & Weekends" value={form.availability} onChange={set('availability')} />
              </div>
              <div className="field">
                <label htmlFor="reg-skills">Skills *</label>
                <input id="reg-skills" required placeholder="Driving, First Aid, Logistics…" value={form.skills} onChange={set('skills')} />
              </div>
              <div className="field">
                <label htmlFor="reg-id-type">ID Proof Type *</label>
                <select id="reg-id-type" value={form.idProofType} onChange={set('idProofType')}>
                  <option value="AADHAAR">Aadhaar Card (12 digits)</option>
                  <option value="DRIVING_LICENSE">Driving License</option>
                  <option value="VOTER_ID">Voter ID</option>
                  <option value="PASSPORT">Passport</option>
                  <option value="OTHER">Other Govt ID</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="reg-id-num">
                  {form.idProofType === 'AADHAAR' ? 'Aadhaar Number (12 digits) *' : 'ID Proof Number *'}
                </label>
                <input
                  id="reg-id-num"
                  required
                  placeholder={form.idProofType === 'AADHAAR' ? '1234 5678 9012' : 'Enter ID number'}
                  value={form.idProofNumber}
                  onChange={set('idProofNumber')}
                />
                <span className="field-hint">Kept private and visible only to Administrators for verification.</span>
              </div>
              <div className="field span-2">
                <label htmlFor="reg-exp">Previous Relief / Volunteering Experience</label>
                <textarea id="reg-exp" placeholder="Briefly describe relevant experience (optional)" value={form.experience} onChange={set('experience')} />
              </div>
              <div className="field span-2">
                <label htmlFor="reg-vol-doc">Government / Volunteer ID Document (PDF, PNG, JPEG, max 5 MB) *</label>
                <input
                  id="reg-vol-doc"
                  type="file"
                  required
                  accept="application/pdf,image/png,image/jpeg"
                  onChange={(e) => setDocumentFile(e.target.files?.[0] || null)}
                />
                <span className="field-hint">Reviewed only by Administrators to verify your identity before approval.</span>
              </div>
            </>
          )}

          <div className="span-2" style={{ marginTop: 6 }}>
            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
              {submitting
                ? 'Submitting…'
                : form.role === 'PARTNER'
                  ? 'Create Partner Account & Continue to Organization Form'
                  : `Submit ${isCoordinator ? 'Coordinator' : 'Volunteer'} Application for Verification`}
            </button>
          </div>
        </form>

        <p style={{ marginTop: 18, fontSize: '0.88rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
