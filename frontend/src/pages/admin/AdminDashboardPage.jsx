import { Activity, Building2, ClipboardCheck, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import KpiCard from '../../components/common/KpiCard'
import StatusBadge from '../../components/common/StatusBadge'
import { useToast } from '../../hooks/useToast'
import { adminService } from '../../services/adminService'
import { formatDateTime, formatNumber } from '../../utils/formatters'

/**
 * Admin governance overview covering partners, coordinator applications, users, and audit logs.
 */
function AdminDashboardPage() {
  const { showApiError } = useToast()
  const [partners, setPartners] = useState([])
  const [coordApps, setCoordApps] = useState([])
  const [users, setUsers] = useState([])
  const [audits, setAudits] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      try {
        const [p, c, u, a] = await Promise.all([
          adminService.getAllPartners(),
          adminService.getCoordinatorApplications(),
          adminService.getUsers(),
          adminService.getAuditEvents(),
        ])
        if (!active) return
        setPartners(p)
        setCoordApps(c)
        setUsers(u)
        setAudits(a)
      } catch (err) {
        if (active) showApiError(err, 'Failed to load admin overview')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [showApiError])

  if (loading) {
    return <div className="text-center py-5 text-muted">Loading Admin Overview...</div>
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="h3 mb-1 fw-bold">Admin Governance Dashboard</h1>
        <p className="text-muted small mb-0">
          Review partner organization verifications, coordinator applications, user accounts, and audit logs.
        </p>
      </div>

      <div className="row g-3">
        <div className="col-sm-6 col-xl-3">
          <KpiCard
            label="Pending Partner Reviews"
            value={formatNumber(
              partners.filter((p) => p.verification_status === 'PENDING').length,
            )}
            subtitle={`${partners.filter((p) => p.verification_status === 'VERIFIED').length} verified partners`}
            icon={Building2}
            variant="warning"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <KpiCard
            label="Pending Coordinator Apps"
            value={formatNumber(
              coordApps.filter((c) => c.verification_status === 'PENDING').length,
            )}
            subtitle={`${coordApps.length} total applications`}
            icon={ClipboardCheck}
            variant="info"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <KpiCard
            label="Active Users"
            value={formatNumber(users.filter((u) => u.account_status === 'ACTIVE').length)}
            subtitle={`${users.length} registered accounts`}
            icon={Users}
            variant="primary"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <KpiCard
            label="Audit Events"
            value={formatNumber(audits.length)}
            subtitle="Immutable system trail"
            icon={Activity}
            variant="success"
          />
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h2 className="h6 mb-0 fw-semibold">Partner Applications Queue</h2>
              <Link to="/admin/partners" className="small text-decoration-none">
                Review All
              </Link>
            </div>
            <div className="list-group list-group-flush">
              {partners.slice(0, 5).map((p) => (
                <div
                  key={p.partner_id}
                  className="list-group-item d-flex justify-content-between align-items-center"
                >
                  <div>
                    <div className="fw-semibold small">{p.organization_name}</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                      {p.application_number} • {p.service_area}
                    </div>
                  </div>
                  <StatusBadge value={p.verification_status} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h2 className="h6 mb-0 fw-semibold">Recent Audit Events</h2>
              <Link to="/admin/audit" className="small text-decoration-none">
                Full Audit Log
              </Link>
            </div>
            <div className="list-group list-group-flush">
              {audits.slice(0, 5).map((ev) => (
                <div key={ev.audit_id} className="list-group-item small">
                  <div className="d-flex justify-content-between">
                    <code>{ev.action}</code>
                    <span className="text-muted">{formatDateTime(ev.created_at)}</span>
                  </div>
                  <div className="text-muted mt-1">{ev.description}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboardPage
