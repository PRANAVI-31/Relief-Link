import {
  Activity,
  BarChart3,
  Building2,
  CalendarClock,
  ClipboardCheck,
  ClipboardList,
  FileCheck2,
  GitCompareArrows,
  Globe,
  History,
  Inbox,
  LayoutDashboard,
  Package,
  PackageSearch,
  Send,
  ShieldCheck,
  Truck,
  UserCheck,
  UserCog,
  Users,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

const NAV_BY_ROLE = {
  COORDINATOR: [
    { to: '/coordinator', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/coordinator/needs', label: 'Manage Needs', icon: ClipboardList },
    { to: '/coordinator/submissions', label: 'Public Submissions', icon: Inbox },
    { to: '/coordinator/catalogue', label: 'Resource Catalogue', icon: PackageSearch },
    { to: '/coordinator/allocations', label: 'Allocations', icon: GitCompareArrows },
    { to: '/coordinator/dispatches', label: 'Volunteer Dispatch', icon: Truck },
    { to: '/coordinator/delivery-verification', label: 'Delivery Verification', icon: FileCheck2 },
    { to: '/coordinator/reports', label: 'Reports', icon: BarChart3 },
    { to: '/coordinator/timeline', label: 'Activity Timeline', icon: Activity },
    { to: '/coordinator/profile', label: 'Profile', icon: UserCog },
  ],
  PARTNER: [
    { to: '/partner', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/partner/organization', label: 'My Organization', icon: Building2 },
    { to: '/partner/verification', label: 'Verification Status', icon: ShieldCheck },
    { to: '/partner/offers', label: 'Resource Offers', icon: Package },
    { to: '/partner/allocations', label: 'Allocation History', icon: History },
    { to: '/partner/profile', label: 'Profile', icon: UserCog },
  ],
  VOLUNTEER: [
    { to: '/volunteer', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/volunteer/tasks', label: 'My Tasks', icon: Truck },
    { to: '/volunteer/deliveries', label: 'Delivery Updates', icon: Send },
    { to: '/volunteer/availability', label: 'Availability', icon: CalendarClock },
    { to: '/volunteer/profile', label: 'Profile', icon: UserCheck },
  ],
  ADMIN: [
    { to: '/admin', label: 'Overview', icon: ShieldCheck, end: true },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/partners', label: 'Partner Verification', icon: ClipboardCheck },
    { to: '/admin/coordinators', label: 'Coordinator Applications', icon: UserCheck },
    { to: '/admin/audit', label: 'Audit Logs', icon: Activity },
  ],
}

/**
 * Role-specific dark sidebar navigation.
 */
function Sidebar({ open, onClose }) {
  const { user } = useAuth()
  const items = NAV_BY_ROLE[user?.role] || []

  return (
    <aside
      className={`rl-sidebar p-3 d-flex flex-column justify-content-between ${
        open ? 'd-flex' : 'd-none d-lg-flex'
      }`}
    >
      <div>
        <div
          className="text-uppercase text-muted fw-bold mb-2 px-2"
          style={{ fontSize: '0.68rem', letterSpacing: '0.08em' }}
        >
          {user?.role} Workspace
        </div>
        <ul className="nav flex-column gap-1">
          {items.map(({ to, label, icon: Icon, end }) => (
            <li className="nav-item" key={to}>
              <NavLink
                to={to}
                end={end}
                onClick={onClose}
                className={({ isActive }) =>
                  `nav-link rl-nav-link d-flex align-items-center gap-2 ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={16} />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      <div className="pt-3 border-top mt-4">
        <NavLink
          to="/"
          onClick={onClose}
          className="nav-link rl-nav-link d-flex align-items-center gap-2"
        >
          <Globe size={16} />
          <span>Public Portal</span>
        </NavLink>
      </div>
    </aside>
  )
}

export default Sidebar
