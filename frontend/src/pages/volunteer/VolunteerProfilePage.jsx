import { useCallback, useEffect, useState } from 'react';
import { volunteersApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ErrorAlert, LoadingState, RoleBadge, StatusBadge } from '../../components/ui';

const emptyForm = {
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
  availabilityStatus: 'AVAILABLE',
};

export function VolunteerProfilePage() {
  const { user } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState(emptyForm);
  const [hasProfile, setHasProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const profile = await volunteersApi
        .getProfile()
        .catch((err) => (err.status === 404 ? null : Promise.reject(err)));
      if (profile) {
        setHasProfile(true);
        setForm({
          age: profile.age != null ? String(profile.age) : '',
          address: profile.address || '',
          city: profile.city || '',
          state: profile.state || '',
          skills: profile.skills || '',
          availability: profile.availability || '',
          experience: profile.experience || '',
          emergencyContact: profile.emergencyContact || '',
          idProofType: profile.idProofType || 'AADHAAR',
          idProofNumber: profile.idProofNumber || '',
          availabilityStatus: profile.availabilityStatus || 'AVAILABLE',
        });
      }
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const set = (k) => (e) => setForm((prev) => ({ ...prev, [k]: e.target.value }));

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await volunteersApi.saveProfile({
        age: form.age ? Number(form.age) : null,
        address: form.address.trim() || null,
        city: form.city.trim() || null,
        state: form.state.trim() || null,
        skills: form.skills.trim() || null,
        availability: form.availability.trim() || null,
        experience: form.experience.trim() || null,
        emergencyContact: form.emergencyContact.trim() || null,
        idProofType: form.idProofType || null,
        idProofNumber: form.idProofNumber.trim() || null,
        availabilityStatus: form.availabilityStatus,
      });
      setHasProfile(true);
      toast.success('Volunteer profile saved.');
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async () => {
    const next = form.availabilityStatus === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE';
    try {
      await volunteersApi.setAvailability(next);
      setForm((f) => ({ ...f, availabilityStatus: next }));
      toast.success(`Availability set to ${next}.`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingState />;

  return (
    <div style={{ maxWidth: 820 }}>
      <div className="page-header">
        <div>
          <h1>Volunteer Profile</h1>
          <p className="page-subtitle">Keep your skills and availability up to date so coordinators can assign dispatches.</p>
        </div>
        {hasProfile && (
          <div className="header-actions">
            <StatusBadge status={form.availabilityStatus} />
            <button type="button" className="btn btn-secondary btn-sm" onClick={toggleAvailability}>
              Mark {form.availabilityStatus === 'AVAILABLE' ? 'Unavailable' : 'Available'}
            </button>
          </div>
        )}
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

      <div className="card">
        <div className="card-header"><h2>Volunteer Profile Details</h2></div>
        <ErrorAlert error={error} />
        <form onSubmit={saveProfile} className="form-grid">
          <div className="field">
            <label>Age (18–100)</label>
            <input type="number" min="18" max="100" value={form.age} onChange={set('age')} />
          </div>
          <div className="field">
            <label>Availability Status</label>
            <select value={form.availabilityStatus} onChange={set('availabilityStatus')}>
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="UNAVAILABLE">UNAVAILABLE</option>
            </select>
          </div>
          <div className="field">
            <label>City</label>
            <input value={form.city} onChange={set('city')} />
          </div>
          <div className="field">
            <label>State</label>
            <input value={form.state} onChange={set('state')} />
          </div>
          <div className="field span-2">
            <label>Address</label>
            <input value={form.address} onChange={set('address')} />
          </div>
          <div className="field">
            <label>Availability Schedule</label>
            <input value={form.availability} onChange={set('availability')} placeholder="e.g., Weekdays & Weekends" />
          </div>
          <div className="field">
            <label>Emergency Contact (7–15 digits)</label>
            <input value={form.emergencyContact} onChange={set('emergencyContact')} />
          </div>
          <div className="field">
            <label>ID Proof Type</label>
            <select value={form.idProofType} onChange={set('idProofType')}>
              <option value="AADHAAR">Aadhaar Card</option>
              <option value="DRIVING_LICENSE">Driving License</option>
              <option value="VOTER_ID">Voter ID</option>
              <option value="PASSPORT">Passport</option>
              <option value="OTHER">Other Govt ID</option>
            </select>
          </div>
          <div className="field">
            <label>ID Proof / Aadhaar Number</label>
            <input value={form.idProofNumber} onChange={set('idProofNumber')} placeholder={form.idProofType === 'AADHAAR' ? '12 digits' : 'ID number'} />
          </div>
          <div className="field span-2">
            <label>Skills</label>
            <textarea value={form.skills} onChange={set('skills')} placeholder="Driving, First Aid, Logistics, Translation…" />
          </div>
          <div className="field span-2">
            <label>Experience</label>
            <textarea value={form.experience} onChange={set('experience')} />
          </div>
          <div className="span-2">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
