import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { getHomeRouteForRole } from '../../utils/roleRouting'

const REGISTERABLE_ROLES = ['COORDINATOR', 'PARTNER', 'VOLUNTEER']

/**
 * Account registration page matching `users` and optional `coordinator_profiles` columns.
 */
function RegisterPage() {
  const { register } = useAuth()
  const { showSuccess, showApiError } = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone_number: '',
    password: '',
    role: 'COORDINATOR',
    organization_name: '',
    designation: '',
    registration_number: '',
    service_area: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.full_name.trim()) errs.full_name = 'Full name is required.'
    if (!form.email.trim()) errs.email = 'Email is required.'
    if (!form.phone_number.trim()) errs.phone_number = 'Phone number is required.'
    if (!form.password || form.password.length < 6) {
      errs.password = 'Password must be at least 6 characters.'
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs)
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        full_name: form.full_name,
        email: form.email,
        phone_number: form.phone_number,
        password: form.password,
        role: form.role,
        ...(form.role === 'COORDINATOR'
          ? {
              organization_name: form.organization_name,
              designation: form.designation,
              registration_number: form.registration_number,
              service_area: form.service_area,
            }
          : {}),
      }
      const session = await register(payload)
      showSuccess('Account registered successfully.')
      if (session.user) {
        navigate(getHomeRouteForRole(session.user.role), { replace: true })
      } else {
        navigate('/login')
      }
    } catch (err) {
      const parsed = showApiError(err, 'Registration Failed')
      if (parsed.fieldErrors) setFieldErrors(parsed.fieldErrors)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="row justify-content-center py-2">
      <div className="col-md-8 col-lg-6">
        <div className="card border-0 shadow-sm">
          <div className="card-body p-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <UserPlus size={24} className="text-primary" />
              <h1 className="h4 mb-0 fw-bold">Create ReliefLink Account</h1>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Role *</label>
                <select
                  name="role"
                  className="form-select"
                  value={form.role}
                  onChange={handleChange}
                >
                  {REGISTERABLE_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <div className="form-text">
                  Coordinators and Partner Organizations require verification review before full
                  privileges are active.
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Full Name *</label>
                  <input
                    type="text"
                    name="full_name"
                    maxLength={100}
                    className={`form-control ${fieldErrors.full_name ? 'is-invalid' : ''}`}
                    value={form.full_name}
                    onChange={handleChange}
                  />
                  {fieldErrors.full_name && (
                    <div className="invalid-feedback">{fieldErrors.full_name}</div>
                  )}
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Phone Number *</label>
                  <input
                    type="tel"
                    name="phone_number"
                    maxLength={15}
                    className={`form-control ${fieldErrors.phone_number ? 'is-invalid' : ''}`}
                    value={form.phone_number}
                    onChange={handleChange}
                  />
                  {fieldErrors.phone_number && (
                    <div className="invalid-feedback">{fieldErrors.phone_number}</div>
                  )}
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Email *</label>
                  <input
                    type="email"
                    name="email"
                    maxLength={150}
                    className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
                    value={form.email}
                    onChange={handleChange}
                  />
                  {fieldErrors.email && (
                    <div className="invalid-feedback">{fieldErrors.email}</div>
                  )}
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Password *</label>
                  <input
                    type="password"
                    name="password"
                    className={`form-control ${fieldErrors.password ? 'is-invalid' : ''}`}
                    value={form.password}
                    onChange={handleChange}
                  />
                  {fieldErrors.password && (
                    <div className="invalid-feedback">{fieldErrors.password}</div>
                  )}
                </div>
              </div>

              {form.role === 'COORDINATOR' && (
                <div className="border rounded-3 p-3 bg-light mb-3">
                  <div className="small fw-bold mb-2">
                    Coordinator Profile Details (for Admin Verification)
                  </div>
                  <div className="row g-2">
                    <div className="col-sm-6">
                      <label className="form-label small">Organization Name</label>
                      <input
                        type="text"
                        name="organization_name"
                        maxLength={150}
                        className="form-control form-control-sm"
                        value={form.organization_name}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label small">Designation</label>
                      <input
                        type="text"
                        name="designation"
                        maxLength={100}
                        className="form-control form-control-sm"
                        value={form.designation}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label small">Registration Number</label>
                      <input
                        type="text"
                        name="registration_number"
                        maxLength={100}
                        className="form-control form-control-sm"
                        value={form.registration_number}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label small">Service Area</label>
                      <input
                        type="text"
                        name="service_area"
                        maxLength={150}
                        className="form-control form-control-sm"
                        value={form.service_area}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary w-100"
              >
                {submitting ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <div className="text-center small mt-3">
              Already registered? <Link to="/login">Sign in</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
