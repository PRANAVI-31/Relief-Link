import { CheckCircle2, Clock, PackageCheck, Truck, UserCheck } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import StatCard from '../../components/common/StatCard'
import StatusBadge from '../../components/common/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { volunteerService } from '../../services/volunteerService'
import { formatDateTime, formatNumber } from '../../utils/formatters'

/**
 * Volunteer Overview Dashboard: Total assigned, pending, accepted, completed tasks & availability.
 */
function VolunteerDashboardPage() {
  const { user } = useAuth()
  const { showApiError } = useToast()
  const [loading, setLoading] = useState(true)
  const [tasks, setTasks] = useState([])
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [t, p] = await Promise.all([
          volunteerService.getMyTasks(),
          volunteerService.getMyProfile().catch(() => null),
        ])
        if (!active) return
        setTasks(t)
        setProfile(p)
      } catch (err) {
        if (active) showApiError(err, 'Failed to load volunteer overview')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [showApiError])

  const counts = useMemo(() => {
    return {
      total: tasks.length,
      pending: tasks.filter((t) => t.status === 'pending').length,
      accepted: tasks.filter((t) => t.status === 'accepted' || t.status === 'picked_up').length,
      completed: tasks.filter((t) => t.status === 'delivered').length,
    }
  }, [tasks])

  if (loading) return <LoadingSpinner label="Loading volunteer overview..." />

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h1 className="h3 mb-1 fw-bold text-white">Welcome, {user?.full_name}</h1>
          <p className="text-muted small mb-0">
            Track your assigned community aid deliveries, proofs, and availability status.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="small text-muted">Availability:</span>
          <StatusBadge value={profile?.availability_status || 'UNAVAILABLE'} />
          <Link to="/volunteer/availability" className="btn btn-outline-primary btn-sm">
            Change Availability
          </Link>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Total Assigned Tasks"
            value={formatNumber(counts.total)}
            icon={Truck}
            variant="primary"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Pending Tasks"
            value={formatNumber(counts.pending)}
            icon={Clock}
            variant="warning"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Accepted / In Transit"
            value={formatNumber(counts.accepted)}
            icon={PackageCheck}
            variant="info"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Completed Tasks"
            value={formatNumber(counts.completed)}
            icon={CheckCircle2}
            variant="success"
          />
        </div>
      </div>

      <div className="card">
        <div className="card-header py-3 d-flex justify-content-between align-items-center">
          <h2 className="h6 mb-0 fw-semibold d-flex align-items-center gap-2">
            <UserCheck size={16} className="rl-text-accent" />
            <span>Recent Assigned Tasks</span>
          </h2>
          <Link to="/volunteer/tasks" className="small rl-text-accent text-decoration-none">
            Open Task Queue
          </Link>
        </div>
        <div className="card-body p-0">
          {tasks.length === 0 ? (
            <EmptyState title="No tasks assigned yet" />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 rl-table">
                <thead className="table-light">
                  <tr>
                    <th>Dispatch ID</th>
                    <th>Category</th>
                    <th>Assigned Qty</th>
                    <th>Area</th>
                    <th>Planned Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.slice(0, 5).map((t) => (
                    <tr key={t.dispatch_id}>
                      <td className="fw-semibold">#{t.dispatch_id}</td>
                      <td>{t.category}</td>
                      <td className="small">
                        {formatNumber(t.assigned_quantity)} {t.unit}
                      </td>
                      <td className="small">{t.area}</td>
                      <td className="small">{formatDateTime(t.planned_at)}</td>
                      <td>
                        <StatusBadge value={t.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default VolunteerDashboardPage
