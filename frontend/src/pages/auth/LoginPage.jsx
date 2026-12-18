import { Database, LogIn, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { API_BASE_URL } from '../../services/apiClient'
import { getHomeRouteForRole } from '../../utils/roleRouting'

const DEMO_ACCOUNTS = [
  { role: 'COORDINATOR', email: 'coordinator@relieflink.org', label: 'Field Coordinator (Priya)' },
  { role: 'ADMIN', email: 'admin@relieflink.org', label: 'System Admin (Aarav)' },
  { role: 'PARTNER', email: 'partner@sevatrust.org', label: 'Verified Partner (Seva Trust)' },
  { role: 'PARTNER', email: 'partner.pending@hopeaid.org', label: 'Pending Partner (HopeAid)' },
  { role: 'VOLUNTEER', email: 'volunteer@relieflink.org', label: 'Volunteer (Vikram)' },
]

/**
 * JWT Sign-in page supporting Spring Boot authentication and optional Demo Mode.
 */
function LoginPage() {
  const { login, demoMode, toggleDemoMode } = useAuth()
  const { showSuccess, showApiError } = useToast()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim() || (!demoMode && !password)) {
      showApiError({ message: 'Please enter both email and password.' }, 'Validation Error')
      return
    }
    setSubmitting(true)
    try {
      const session = await login({ email, password })
      showSuccess(`Signed in as ${session.user.full_name} (${session.user.role})`)
      navigate(getHomeRouteForRole(session.user.role), { replace: true })
    } catch (err) {
      showApiError(err, 'Sign In Failed')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDemoSignIn = async (demoEmail) => {
    if (!demoMode) toggleDemoMode(true)
    setSubmitting(true)
    try {
      // Wait one microtask if toggleDemoMode just persisted to localStorage
      const session = await login({ email: demoEmail, password: 'demo-password' })
      showSuccess(`Demo session started as ${session.user.full_name}`)
      navigate(getHomeRouteForRole(session.user.role), { replace: true })
    } catch (err) {
      showApiError(err, 'Demo Sign In Failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="row justify-content-center g-4 py-2">
      <div className="col-md-6 col-lg-5">
        <div className="card border-0 shadow-sm">
          <div className="card-body p-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <ShieldCheck size={24} className="text-primary" />
              <h1 className="h4 mb-0 fw-bold">Sign In to ReliefLink</h1>
            </div>

            <div className="alert alert-light border small mb-3">
              Mode:{' '}
              <strong>
                {demoMode ? 'Offline Demo Mode (localStorage)' : `Spring Boot API (${API_BASE_URL})`}
              </strong>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@organization.org"
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={demoMode ? 'Any password in Demo Mode' : 'Enter your password'}
                  required={!demoMode}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
              >
                <LogIn size={16} />
                <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              </button>
            </form>

            <div className="text-center small mt-3">
              Need an account? <Link to="/register">Register as Coordinator, Partner, or Volunteer</Link>
            </div>
          </div>
        </div>
      </div>

      <div className="col-md-6 col-lg-5">
        <div className="card border-0 shadow-sm h-100 bg-light">
          <div className="card-body p-4 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex align-items-center gap-2 mb-2">
                <Database size={20} className="text-warning" />
                <h2 className="h6 mb-0 fw-bold">Interactive Role Preview (Demo Mode)</h2>
              </div>
              <p className="small text-muted">
                Preview all workflows end-to-end without waiting for the Spring Boot server.
                Clicking any role below switches to Demo Mode and signs in with schema-seeded data.
              </p>

              <div className="d-grid gap-2 mt-3">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={submitting}
                    className={`btn btn-sm text-start d-flex justify-content-between align-items-center ${
                      acc.role === 'COORDINATOR'
                        ? 'btn-primary'
                        : 'btn-outline-secondary bg-white text-dark'
                    }`}
                    onClick={() => handleDemoSignIn(acc.email)}
                  >
                    <span className="fw-medium">{acc.label}</span>
                    <span className="badge text-bg-light border">{acc.role}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="small text-muted mt-3 pt-2 border-top">
              To test against your live backend, toggle back to <strong>Spring Boot API</strong> in
              the header.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
