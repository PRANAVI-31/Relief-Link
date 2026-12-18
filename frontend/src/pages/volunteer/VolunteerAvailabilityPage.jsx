import { CalendarClock, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import StatusBadge from '../../components/common/StatusBadge'
import { VOLUNTEER_AVAILABILITY_STATUSES } from '../../constants/enums'
import { useToast } from '../../hooks/useToast'
import { volunteerService } from '../../services/volunteerService'

/**
 * Dedicated Volunteer Availability & Schedule toggle (`volunteer_profile.availability_status`).
 */
function VolunteerAvailabilityPage() {
  const { showSuccess, showApiError } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState(null)
  const [availabilityStatus, setAvailabilityStatus] = useState('UNAVAILABLE')
  const [availabilityWindow, setAvailabilityWindow] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const p = await volunteerService.getMyProfile()
        if (!active) return
        setProfile(p)
        if (p) {
          setAvailabilityStatus(p.availability_status || 'UNAVAILABLE')
          setAvailabilityWindow(p.availability || '')
        }
      } catch (err) {
        if (active) showApiError(err, 'Failed to load availability')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [showApiError])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const updated = await volunteerService.updateMyProfile({
        ...(profile || {}),
        availability_status: availabilityStatus,
        availability: availabilityWindow,
      })
      setProfile(updated)
      showSuccess(`Availability updated to ${availabilityStatus}.`)
    } catch (err) {
      showApiError(err, 'Failed to update availability')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner label="Loading availability settings..." />

  return (
    <div className="row justify-content-center">
      <div className="col-lg-7">
        <div className="card">
          <div className="card-header py-3 d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center gap-2">
              <CalendarClock size={18} className="rl-text-accent" />
              <h1 className="h5 mb-0 fw-bold">Volunteer Availability</h1>
            </div>
            <StatusBadge value={availabilityStatus} />
          </div>
          <div className="card-body">
            <form onSubmit={handleSave} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-semibold">Current Status *</label>
                <select
                  className="form-select"
                  value={availabilityStatus}
                  onChange={(e) => setAvailabilityStatus(e.target.value)}
                >
                  {VOLUNTEER_AVAILABILITY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <div className="form-text">
                  Coordinators only assign new dispatches to volunteers marked{' '}
                  <code>AVAILABLE</code>.
                </div>
              </div>

              <div>
                <label className="form-label small fw-semibold">Availability Schedule</label>
                <input
                  type="text"
                  maxLength={100}
                  className="form-control"
                  value={availabilityWindow}
                  onChange={(e) => setAvailabilityWindow(e.target.value)}
                  placeholder="e.g. Weekdays 08:00 - 18:00, Weekends Full Day"
                />
              </div>

              <div className="d-flex justify-content-end">
                <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
                  <Save size={14} className="me-1" />
                  {saving ? 'Saving...' : 'Update Availability'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default VolunteerAvailabilityPage
