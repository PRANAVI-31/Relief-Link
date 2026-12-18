import { Save, UserCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { VOLUNTEER_AVAILABILITY_STATUSES } from '../../constants/enums'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { volunteerService } from '../../services/volunteerService'

/**
 * Volunteer profile editor matching `volunteer_profile` schema columns.
 */
function VolunteerProfilePage() {
  const { user } = useAuth()
  const { showSuccess, showApiError } = useToast()
  const [form, setForm] = useState({
    age: '',
    address: '',
    city: '',
    state: '',
    skills: '',
    availability: '',
    experience: '',
    emergency_contact: '',
    availability_status: 'UNAVAILABLE',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      try {
        const p = await volunteerService.getMyProfile()
        if (!active) return
        if (p) {
          setForm({
            age: p.age ?? '',
            address: p.address || '',
            city: p.city || '',
            state: p.state || '',
            skills: p.skills || '',
            availability: p.availability || '',
            experience: p.experience || '',
            emergency_contact: p.emergency_contact || '',
            availability_status: p.availability_status || 'UNAVAILABLE',
          })
        }
      } catch (err) {
        if (active) showApiError(err, 'Failed to load volunteer profile')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [showApiError])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await volunteerService.updateMyProfile(form)
      showSuccess('Volunteer profile updated.')
    } catch (err) {
      showApiError(err, 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="text-center py-5 text-muted">Loading volunteer profile...</div>
  }

  return (
    <div className="card border-0 shadow-sm">
      <div className="card-header bg-white py-3 d-flex align-items-center gap-2">
        <UserCheck size={18} className="text-primary" />
        <h1 className="h5 mb-0 fw-bold">Volunteer Profile</h1>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Full Name</label>
              <input type="text" className="form-control" value={user?.full_name || ''} disabled />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Availability Status *</label>
              <select
                className="form-select"
                value={form.availability_status}
                onChange={(e) =>
                  setForm((p) => ({ ...p, availability_status: e.target.value }))
                }
              >
                {VOLUNTEER_AVAILABILITY_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Age</label>
              <input
                type="number"
                min={18}
                className="form-control"
                value={form.age}
                onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Address</label>
              <input
                type="text"
                maxLength={255}
                className="form-control"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">City</label>
              <input
                type="text"
                maxLength={100}
                className="form-control"
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">State</label>
              <input
                type="text"
                maxLength={100}
                className="form-control"
                value={form.state}
                onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Availability Schedule</label>
              <input
                type="text"
                maxLength={100}
                className="form-control"
                value={form.availability}
                onChange={(e) => setForm((p) => ({ ...p, availability: e.target.value }))}
                placeholder="e.g. Weekdays 08:00 - 18:00"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Emergency Contact</label>
              <input
                type="tel"
                maxLength={15}
                className="form-control"
                value={form.emergency_contact}
                onChange={(e) => setForm((p) => ({ ...p, emergency_contact: e.target.value }))}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Skills</label>
              <textarea
                rows={2}
                className="form-control"
                value={form.skills}
                onChange={(e) => setForm((p) => ({ ...p, skills: e.target.value }))}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Experience</label>
              <textarea
                rows={2}
                className="form-control"
                value={form.experience}
                onChange={(e) => setForm((p) => ({ ...p, experience: e.target.value }))}
              />
            </div>
          </div>

          <div className="d-flex justify-content-end mt-3">
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary btn-sm d-flex align-items-center gap-1"
            >
              <Save size={15} />
              <span>{saving ? 'Saving...' : 'Save Volunteer Profile'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default VolunteerProfilePage
