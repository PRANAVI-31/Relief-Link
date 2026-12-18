import { Bell } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { adminService } from '../../services/adminService'
import { coordinatorService } from '../../services/coordinatorService'
import { partnerService } from '../../services/partnerService'
import { volunteerService } from '../../services/volunteerService'

/**
 * In-app role-aware notification dropdown in the Navbar.
 */
function NotificationPanel() {
  const { user } = useAuth()
  const [alerts, setAlerts] = useState([])
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let active = true
    async function loadAlerts() {
      if (!user) return
      const items = []
      try {
        if (user.role === 'COORDINATOR') {
          const [subs, dispatches] = await Promise.all([
            coordinatorService.getPublicSubmissions().catch(() => []),
            coordinatorService.getDispatches().catch(() => []),
          ])
          const pendingSubs = subs.filter((s) => s.status === 'PENDING').length
          const pendingProofs = dispatches.filter(
            (d) => d.proof?.verification_status === 'pending',
          ).length
          if (pendingSubs > 0) {
            items.push({
              id: 'subs',
              text: `${pendingSubs} public submission(s) awaiting intake review`,
              to: '/coordinator/submissions',
            })
          }
          if (pendingProofs > 0) {
            items.push({
              id: 'proofs',
              text: `${pendingProofs} delivery proof(s) pending verification`,
              to: '/coordinator/delivery-verification',
            })
          }
        } else if (user.role === 'PARTNER') {
          const p = await partnerService.getMyPartnerProfile().catch(() => null)
          if (p?.organization?.verification_status && p.organization.verification_status !== 'VERIFIED') {
            items.push({
              id: 'partner-status',
              text: `Partner verification status: ${p.organization.verification_status}`,
              to: '/partner/verification',
            })
          }
        } else if (user.role === 'VOLUNTEER') {
          const tasks = await volunteerService.getMyTasks().catch(() => [])
          const pending = tasks.filter((t) => t.status === 'pending').length
          if (pending > 0) {
            items.push({
              id: 'vol-tasks',
              text: `${pending} new dispatch task(s) waiting acceptance`,
              to: '/volunteer/tasks',
            })
          }
        } else if (user.role === 'ADMIN') {
          const [partners, apps] = await Promise.all([
            adminService.getAllPartners().catch(() => []),
            adminService.getCoordinatorApplications().catch(() => []),
          ])
          const pp = partners.filter((p) => p.verification_status === 'PENDING').length
          const ca = apps.filter((c) => c.verification_status === 'PENDING').length
          if (pp > 0) {
            items.push({
              id: 'admin-p',
              text: `${pp} partner application(s) pending verification`,
              to: '/admin/partners',
            })
          }
          if (ca > 0) {
            items.push({
              id: 'admin-c',
              text: `${ca} coordinator application(s) pending approval`,
              to: '/admin/coordinators',
            })
          }
        }
      } catch {
        // ignore alert polling failure
      }
      if (active) setAlerts(items)
    }
    loadAlerts()
    return () => {
      active = false
    }
  }, [user])

  return (
    <div className="position-relative">
      <button
        type="button"
        className="btn btn-outline-secondary btn-sm position-relative d-flex align-items-center"
        aria-label="Notifications"
        onClick={() => setOpen((p) => !p)}
      >
        <Bell size={15} />
        {alerts.length > 0 && (
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
            {alerts.length}
          </span>
        )}
      </button>

      {open && (
        <div
          className="card position-absolute end-0 mt-2 shadow-lg"
          style={{ width: 290, zIndex: 1050 }}
        >
          <div className="card-header py-2 d-flex justify-content-between align-items-center">
            <span className="small fw-semibold">Actionable Alerts</span>
            <button
              type="button"
              className="btn-close btn-sm"
              aria-label="Close"
              onClick={() => setOpen(false)}
            />
          </div>
          <div className="list-group list-group-flush small">
            {alerts.length === 0 ? (
              <div className="p-3 text-muted text-center">No pending alerts.</div>
            ) : (
              alerts.map((a) => (
                <Link
                  key={a.id}
                  to={a.to}
                  className="list-group-item list-group-item-action"
                  onClick={() => setOpen(false)}
                >
                  {a.text}
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationPanel
