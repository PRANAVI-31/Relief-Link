import { Database, HeartHandshake, LogIn, UserPlus, Wifi } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getHomeRouteForRole } from '../../utils/roleRouting'
import SafetyNotice from '../common/SafetyNotice'

/**
 * Public shell for the landing page, login, and registration pages.
 */
function PublicLayout() {
  const { isAuthenticated, user, demoMode, toggleDemoMode } = useAuth()

  return (
    <div className="d-flex flex-column min-vh-100">
      <SafetyNotice />
      <nav className="navbar navbar-expand-lg rl-navbar py-2">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center gap-2 fw-bold text-white" to="/">
            <span className="p-1 rounded-2 bg-info bg-opacity-10 rl-text-accent d-inline-flex">
              <HeartHandshake size={22} />
            </span>
            <span>
              Relief<span className="rl-text-accent">Link</span>
            </span>
          </Link>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            <a className="btn btn-link btn-sm text-decoration-none text-muted d-none d-md-inline" href="/#how-it-works">
              How It Works
            </a>
            <a className="btn btn-link btn-sm text-decoration-none text-muted d-none d-md-inline" href="/#submit-need">
              Submit Need
            </a>

            <button
              type="button"
              className={`btn btn-sm d-flex align-items-center gap-1 ${
                demoMode ? 'btn-warning' : 'btn-outline-secondary'
              }`}
              onClick={() => toggleDemoMode(!demoMode)}
              title="Toggle between Spring Boot REST API and Offline Demo Mode"
            >
              {demoMode ? <Database size={14} /> : <Wifi size={14} />}
              <span>{demoMode ? 'Demo Mode' : 'Spring API'}</span>
            </button>

            {isAuthenticated ? (
              <Link className="btn btn-primary btn-sm" to={getHomeRouteForRole(user?.role)}>
                Go to {user?.role} Workspace
              </Link>
            ) : (
              <>
                <Link
                  className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1"
                  to="/login"
                >
                  <LogIn size={14} />
                  <span>Login</span>
                </Link>
                <Link
                  className="btn btn-primary btn-sm d-flex align-items-center gap-1"
                  to="/register"
                >
                  <UserPlus size={14} />
                  <span>Register</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="container py-4 flex-grow-1">
        <Outlet />
      </main>

      <footer className="border-top py-4 mt-4 text-muted small">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <strong className="text-white">ReliefLink</strong> — Coordinate verified needs, available
            supplies and field delivery.
          </div>
          <div>Non-emergency community aid coordination platform</div>
        </div>
      </footer>
    </div>
  )
}

export default PublicLayout
