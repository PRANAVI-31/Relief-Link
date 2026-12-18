import { Save, UserCog } from 'lucide-react'
import { useEffect, useState } from 'react'
import StatusBadge from '../../components/common/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { coordinatorService } from '../../services/coordinatorService'
import { formatDateTime } from '../../utils/formatters'

/**
 * Manages `coordinator_profiles` and displays `coordinator_applications` verification status.
 */
function CoordinatorProfilePage() {
  const { user } = useAuth()
  const { showSuccess, showApiError } = useToast()
  const [application, setApplication] = useState(null)
  const [form, setForm] = useState({
    phone_number: '',
    organization_name: '',
    designation: '',
    registration_number: '',
    service_area: '',
    document_reference: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      try {
        const data = await coordinatorService.getMyProfile()
        if (!active) return
        setApplication(data.application || null)
        if (data.profile) {
          setForm({
            phone_number: data.profile.phone_number || '',
            organization_name: data.profile.organization_name || '',
            designation: data.profile.designation || '',
            registration_number: data.profile.registration_number || '',
            service_area: data.profile.service_area || '',
            document_reference: data.profile.document_reference || '',
          })
        }
      } catch (err) {
        if (active) showApiError(err, 'Failed to load coordinator profile')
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
      await coordinatorService.updateProfile(form)
      showSuccess('Coordinator profile updated.')
    } catch (err) {
      showApiError(err, 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="text-center py-5 text-muted">Loading profile...</div>
  }

  return (
    <div className="row g-4">
      <div className="col-lg-8">
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white py-3 d-flex align-items-center gap-2">
            <UserCog size={18} className="text-primary" />
            <h1 className="h5 mb-0 fw-bold">Coordinator Profile</h1>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Full Name</label>
                  <input type="text" className="form-control" value={user?.full_name || ''} disabled />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Phone Number</label>
                  <input
                    type="tel"
                    maxLength={15}
                    className="form-control"
                    value={form.phone_number}
                    onChange={(e) => setForm((p) => ({ ...p, phone_number: e.target.value }))}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Organization Name</label>
                  <input
                    type="text"
                    maxLength={150}
                    className="form-control"
                    value={form.organization_name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, organization_name: e.target.value }))
                    }
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Designation</label>
                  <input
                    type="text"
                    maxLength={100}
                    className="form-control"
                    value={form.designation}
                    onChange={(e) => setForm((p) => ({ ...p, designation: e.target.value }))}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Registration Number</label>
                  <input
                    type="text"
                    maxLength={100}
                    className="form-control"
                    value={form.registration_number}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, registration_number: e.target.value }))
                    }
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Service Area</label>
                  <input
                    type="text"
                    maxLength={150}
                    className="form-control"
                    value={form.service_area}
                    onChange={(e) => setForm((p) => ({ ...p, service_area: e.target.value }))}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Document Reference</label>
                  <input
                    type="text"
                    maxLength={255}
                    className="form-control"
                    value={form.document_reference}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, document_reference: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="mt-3 d-flex justify-content-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-primary btn-sm d-flex align-items-center gap-1"
                >
                  <Save size={15} />
                  <span>{saving ? 'Saving...' : 'Save Profile'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="col-lg-4">
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white py-3">
            <h2 className="h6 mb-0 fw-semibold">Application Status</h2>
          </div>
          <div className="card-body small">
            {application ? (
              <div className="d-flex flex-column gap-2">
                <div>
                  <strong>Status:</strong>{' '}
                  <StatusBadge value={application.verification_status} />
                </div>
                <div>
                  <strong>Submitted At:</strong> {formatDateTime(application.submitted_at)}
                </div>
                <div>
                  <strong>Reviewed At:</strong> {formatDateTime(application.reviewed_at)}
                </div>
                <div>
                  <strong>Remarks:</strong> {application.review_remarks || '—'}
                </div>
              </div>
            ) : (
              <div className="text-muted">No coordinator application record found.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CoordinatorProfilePage
