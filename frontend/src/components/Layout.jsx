import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrandWordmark, Icon, RoleBadge, SafetyBanner } from './ui';

export function PublicLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div>
      <SafetyBanner />
      <header className="public-nav">
        <div className="public-nav-inner">
          <Link to="/" className="brand">
            <BrandWordmark />
          </Link>
          <nav className="nav-links">
            <a href="/#how-it-works" className="btn btn-ghost btn-sm">How It Works</a>
            <Link to="/submit-need" className="btn btn-ghost btn-sm">Submit Need</Link>
            {user ? (
              <>
                <Link to="/dashboard" className="btn btn-primary btn-sm">
                  Go to {user.role} Workspace
                </Link>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                >
                  {Icon.logOut}
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary btn-sm">Sign In</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="public-main">
        <Outlet />
      </main>
      <footer className="public-footer">
        ReliefLink — Community Disaster Resource Coordination. Public views never expose personal contact details.
      </footer>
    </div>
  );
}

function getNavSections(role) {
  const workspaceLabel =
    role === 'ADMIN'
      ? 'Admin Workspace'
      : role === 'COORDINATOR'
        ? 'Coordinator Workspace'
        : role === 'PARTNER'
          ? 'Partner Workspace'
          : 'Volunteer Workspace';

  const sections = [
    {
      label: workspaceLabel,
      items: [{ to: '/dashboard', label: 'Overview', icon: Icon.shield }],
    },
  ];

  if (role === 'COORDINATOR') {
    sections.push({
      label: 'Workflow',
      items: [
        { to: '/submissions', label: 'Intake Queue', icon: Icon.inbox },
        { to: '/requests', label: 'Needs & Requests', icon: Icon.megaphone },
        { to: '/allocations', label: 'Supply & Allocations', icon: Icon.gitBranch },
        { to: '/dispatches', label: 'Dispatches & Proofs', icon: Icon.truck },
        { to: '/volunteers', label: 'Volunteers', icon: Icon.users },
      ],
    });
    sections.push({
      label: 'Insights & Profile',
      items: [
        { to: '/reports', label: 'Fulfilment Reports', icon: Icon.barChart },
        { to: '/audit-events', label: 'Audit Logs', icon: Icon.activity },
        { to: '/coordinator-profile', label: 'My Profile', icon: Icon.user },
      ],
    });
  }

  if (role === 'ADMIN') {
    sections.push({
      label: 'Governance',
      items: [
        { to: '/admin/users', label: 'Users', icon: Icon.users },
        { to: '/admin/partners', label: 'Partner Verification', icon: Icon.building },
        { to: '/admin/coordinator-apps', label: 'Coordinator Applications', icon: Icon.clipboardCheck },
        { to: '/admin/volunteers', label: 'Volunteer Applications', icon: Icon.userCheck },
        { to: '/reports', label: 'Fulfilment Reports', icon: Icon.barChart },
        { to: '/audit-events', label: 'Audit Logs', icon: Icon.activity },
      ],
    });
  }

  if (role === 'PARTNER') {
    sections.push({
      label: 'Supply Management',
      items: [
        { to: '/partner/requests', label: 'Coordinator Requests', icon: Icon.megaphone },
        { to: '/partner/organization', label: 'Organization & Docs', icon: Icon.building },
        { to: '/partner/offers', label: 'My Resource Offers', icon: Icon.packageBox },
      ],
    });
  }

  if (role === 'VOLUNTEER') {
    sections.push({
      label: 'Field Delivery',
      items: [
        { to: '/dispatches', label: 'My Dispatch Tasks', icon: Icon.truck },
        { to: '/volunteer/profile', label: 'My Profile', icon: Icon.user },
      ],
    });
  }

  return sections;
}

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const sections = getNavSections(user?.role);

  return (
    <div className="workspace-root">
      <SafetyBanner />

      <header className="app-topbar">
        <div className="topbar-left">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          </button>
          <Link to="/dashboard" className="brand">
            <BrandWordmark />
          </Link>
        </div>

        <div className="topbar-right">
          <div className="topbar-user">
            <div className="topbar-user-meta">
              <div className="topbar-user-name">{user?.fullName}</div>
              <div className="topbar-user-email">{user?.email}</div>
            </div>
            <RoleBadge role={user?.role} />
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            {Icon.logOut}
            Sign Out
          </button>
        </div>
      </header>

      <div className="app-shell">
        <div
          className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
          onClick={() => setSidebarOpen(false)}
        />
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <nav className="sidebar-nav">
            {sections.map((section) => (
              <div key={section.label} style={{ marginBottom: 8 }}>
                <div className="sidebar-section-label">{section.label}</div>
                {section.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/dashboard'}
                    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>
        </aside>

        <div className="app-main-col">
          <main className="app-content">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
