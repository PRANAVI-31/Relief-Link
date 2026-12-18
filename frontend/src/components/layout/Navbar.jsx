import {
  Database,
  HeartHandshake,
  LogOut,
  Menu,
  RefreshCw,
  Wifi,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { demoStore } from '../../services/demoStore'
import { getHomeRouteForRole } from '../../utils/roleRouting'
import NotificationPanel from '../common/NotificationPanel'
import StatusBadge from '../common/StatusBadge'

/**
 * Top navigation bar for authenticated dark-theme workspaces.
 */
function Navbar({ onToggleSidebar }) {
  const { user, demoMode, toggleDemoMode, logout } = useAuth()
  const { showSuccess } = useToast()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleResetDemo = () => {
    demoStore.reset()
    showSuccess('Demo database reset to initial seed state.')
    window.location.reload()
  }

  return (
    <nav className="navbar navbar-expand-lg rl-navbar px-3 py-2">
      <div className="container-fluid">
        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm d-lg-none"
            aria-label="Toggle menu"
            onClick={onToggleSidebar}
          >
            <Menu size={18} />
          </button>
          <Link
            className="navbar-brand d-flex align-items-center gap-2 fw-bold mb-0 text-white"
            to={getHomeRouteForRole(user?.role)}
          >
            <span className="p-1 rounded-2 bg-info bg-opacity-10 rl-text-accent d-inline-flex">
              <HeartHandshake size={20} />
            </span>
            <span>
              Relief<span className="rl-text-accent">Link</span>
            </span>
          </Link>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <NotificationPanel />

          <button
            type="button"
            className={`btn btn-sm d-flex align-items-center gap-1 ${
              demoMode ? 'btn-warning' : 'btn-outline-info'
            }`}
            title="Switch between Spring Boot REST API and local Demo Mode"
            onClick={() => {
              toggleDemoMode(!demoMode)
              navigate('/login')
            }}
          >
            {demoMode ? <Database size={14} /> : <Wifi size={14} />}
            <span>{demoMode ? 'Demo Mode' : 'Spring API'}</span>
          </button>

          {demoMode && (
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1"
              title="Reset local demo database"
              onClick={handleResetDemo}
            >
              <RefreshCw size={14} />
              <span className="d-none d-md-inline">Reset</span>
            </button>
          )}

          <div className="d-flex align-items-center gap-2 border-start ps-3 ms-1">
            <div className="text-end d-none d-sm-block lh-sm">
              <div className="small fw-semibold text-white">{user?.full_name}</div>
              <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                {user?.email}
              </div>
            </div>
            <StatusBadge value={user?.role} />
          </div>

          <button
            type="button"
            className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1 ms-1"
            onClick={handleLogout}
          >
            <LogOut size={14} />
            <span className="d-none d-md-inline">Sign Out</span>
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
