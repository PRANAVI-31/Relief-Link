import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import SafetyNotice from '../components/common/SafetyNotice'
import Navbar from '../components/layout/Navbar'
import Sidebar from '../components/layout/Sidebar'

/**
 * Authenticated role workspace layout with persistent safety notice, dark navbar, and sidebar.
 */
function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="d-flex flex-column min-vh-100">
      <SafetyNotice compact />
      <Navbar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
      <div className="d-flex flex-grow-1">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="flex-grow-1 p-3 p-md-4 overflow-auto" style={{ minWidth: 0 }}>
          <div className="container-fluid px-0">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
