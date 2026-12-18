import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  GitCompareArrows,
  Package,
  ShieldAlert,
  Truck,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import ActivityTimeline from '../../components/common/ActivityTimeline'
import EmptyState from '../../components/common/EmptyState'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import StatCard from '../../components/common/StatCard'
import StatusBadge from '../../components/common/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { coordinatorService } from '../../services/coordinatorService'
import { formatDateTime, formatNumber } from '../../utils/formatters'

const URGENCY_COLORS = {
  CRITICAL: '#ef4444',
  HIGH: '#f59e0b',
  MEDIUM: '#06b6d4',
  LOW: '#64748b',
}

/**
 * Complete Coordinator Situation Dashboard with all 8 operational KPIs,
 * category/urgency/fulfilment charts, urgent needs, recent activity, and timeline.
 */
function CoordinatorDashboardPage() {
  const { demoMode } = useAuth()
  const { showApiError } = useToast()
  const [loading, setLoading] = useState(true)
  const [needs, setNeeds] = useState([])
  const [offers, setOffers] = useState([])
  const [allocations, setAllocations] = useState([])
  const [dispatches, setDispatches] = useState([])
  const [audits, setAudits] = useState([])
  const [now] = useState(() => Date.now())

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [n, o, a, d, ev] = await Promise.all([
          coordinatorService.getNeeds(),
          coordinatorService.getOffers(),
          coordinatorService.getAllocations(),
          coordinatorService.getDispatches(),
          coordinatorService.getAuditEvents(),
        ])
        if (!active) return
        setNeeds(n)
        setOffers(o)
        setAllocations(a)
        setDispatches(d)
        setAudits(ev)
      } catch (err) {
        if (active) showApiError(err, 'Failed to load coordinator dashboard')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [showApiError])

  const metrics = useMemo(() => {
    const pendingNeeds = needs.filter((n) => n.status === 'PENDING')
    const verifiedNeeds = needs.filter((n) => n.status === 'VERIFIED')
    const urgentNeeds = needs.filter(
      (n) =>
        (n.urgency === 'CRITICAL' || n.urgency === 'HIGH') &&
        n.status !== 'FULFILLED' &&
        n.status !== 'CANCELLED',
    )
    const activeOffers = offers.filter((o) => o.status === 'ACTIVE')
    const activeAllocations = allocations.filter(
      (a) => a.status !== 'cancelled' && a.status !== 'completed',
    )
    const pendingDispatches = dispatches.filter(
      (d) => d.status === 'pending' || d.status === 'accepted' || d.status === 'picked_up',
    )
    const completedDeliveries = dispatches.filter((d) => d.status === 'delivered')
    const overdueCount = dispatches.filter(
      (d) =>
        d.planned_at &&
        new Date(d.planned_at).getTime() < now &&
        !['delivered', 'cancelled', 'declined'].includes(d.status),
    ).length

    const catMap = {}
    needs.forEach((n) => {
      if (!catMap[n.category]) {
        catMap[n.category] = { category: n.category, needed: 0, allocated: 0 }
      }
      catMap[n.category].needed += n.quantity
      catMap[n.category].allocated += n.allocated_quantity || 0
    })

    const urgencyMap = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 }
    needs.forEach((n) => {
      if (urgencyMap[n.urgency] !== undefined) urgencyMap[n.urgency] += 1
    })
    const urgencyChart = Object.entries(urgencyMap).map(([name, value]) => ({
      name,
      value,
      fill: URGENCY_COLORS[name],
    }))

    const statusChart = [
      { status: 'PENDING', count: pendingNeeds.length },
      { status: 'VERIFIED', count: verifiedNeeds.length },
      { status: 'FULFILLED', count: needs.filter((n) => n.status === 'FULFILLED').length },
      { status: 'CANCELLED', count: needs.filter((n) => n.status === 'CANCELLED').length },
    ]

    return {
      pendingNeeds,
      verifiedNeeds,
      urgentNeeds,
      activeOffers,
      activeAllocations,
      pendingDispatches,
      completedDeliveries,
      overdueCount,
      catChart: Object.values(catMap),
      urgencyChart,
      statusChart,
    }
  }, [needs, offers, allocations, dispatches, now])

  if (loading) {
    return <LoadingSpinner label="Loading Coordinator Command Center..." />
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <div className="d-flex align-items-center gap-2">
            <h1 className="h3 mb-0 fw-bold text-white">Coordinator Overview</h1>
            {demoMode && <span className="badge text-bg-warning">Demo Mode Data</span>}
          </div>
          <p className="text-muted mb-0 small">
            Central command center for verified needs, partner supplies, allocations, and field deliveries.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/coordinator/needs" className="btn btn-outline-primary btn-sm">
            + Add Need
          </Link>
          <Link to="/coordinator/allocations" className="btn btn-primary btn-sm">
            Open Allocation Workspace
          </Link>
        </div>
      </div>

      {/* 8 Coordinator KPI Cards */}
      <div className="row g-3">
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Total Community Needs"
            value={formatNumber(needs.length)}
            icon={ClipboardList}
            variant="primary"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Pending Needs"
            value={formatNumber(metrics.pendingNeeds.length)}
            icon={AlertTriangle}
            variant="warning"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Verified Needs"
            value={formatNumber(metrics.verifiedNeeds.length)}
            icon={ClipboardCheck}
            variant="info"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Critical & High Urgency"
            value={formatNumber(metrics.urgentNeeds.length)}
            subtitle="Active high-priority needs"
            icon={ShieldAlert}
            variant="danger"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Available Resource Offers"
            value={formatNumber(metrics.activeOffers.length)}
            icon={Package}
            variant="info"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Active Allocations"
            value={formatNumber(metrics.activeAllocations.length)}
            icon={GitCompareArrows}
            variant="primary"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Pending Dispatch Tasks"
            value={formatNumber(metrics.pendingDispatches.length)}
            subtitle={`${metrics.overdueCount} overdue`}
            icon={Truck}
            variant="warning"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Completed Deliveries"
            value={formatNumber(metrics.completedDeliveries.length)}
            icon={CheckCircle2}
            variant="success"
          />
        </div>
      </div>

      {/* Charts Row */}
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-header py-3">
              <h2 className="h6 mb-0 fw-semibold">Needs vs Allocated by Category</h2>
            </div>
            <div className="card-body">
              {metrics.catChart.length > 0 ? (
                <div style={{ width: '100%', height: 270 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={metrics.catChart}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#233040" />
                      <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                      <YAxis tick={{ fill: '#94a3b8' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#111720',
                          borderColor: '#233040',
                          color: '#f1f5f9',
                        }}
                      />
                      <Legend />
                      <Bar dataKey="needed" name="Needed" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="allocated" name="Allocated" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState title="No category data" />
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-3">
          <div className="card h-100">
            <div className="card-header py-3">
              <h2 className="h6 mb-0 fw-semibold">Needs by Urgency</h2>
            </div>
            <div className="card-body">
              <div style={{ width: '100%', height: 270 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={metrics.urgencyChart}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {metrics.urgencyChart.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#111720',
                        borderColor: '#233040',
                        color: '#f1f5f9',
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3">
          <div className="card h-100">
            <div className="card-header py-3">
              <h2 className="h6 mb-0 fw-semibold">Fulfilment Status</h2>
            </div>
            <div className="card-body">
              <div style={{ width: '100%', height: 270 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.statusChart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#233040" />
                    <XAxis dataKey="status" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <YAxis allowDecimals={false} tick={{ fill: '#94a3b8' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#111720',
                        borderColor: '#233040',
                        color: '#f1f5f9',
                      }}
                    />
                    <Bar dataKey="count" name="Needs" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Urgent Needs + Latest Resource Offers */}
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-header py-3 d-flex justify-content-between align-items-center">
              <h2 className="h6 mb-0 fw-semibold text-danger">Urgent & High-Priority Needs</h2>
              <Link to="/coordinator/needs" className="small text-decoration-none rl-text-accent">
                Manage Needs
              </Link>
            </div>
            <div className="card-body p-0">
              {metrics.urgentNeeds.length === 0 ? (
                <EmptyState title="No critical or high urgency open needs" />
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0 rl-table">
                    <thead className="table-light">
                      <tr>
                        <th>Need</th>
                        <th>Urgency</th>
                        <th>Remaining</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.urgentNeeds.slice(0, 5).map((n) => (
                        <tr key={n.need_id}>
                          <td>
                            <div className="fw-medium">
                              #{n.need_id} {n.category}
                            </div>
                            <div className="small text-muted">{n.area}</div>
                          </td>
                          <td>
                            <StatusBadge value={n.urgency} />
                          </td>
                          <td className="small">
                            {formatNumber(n.remaining_quantity)} / {formatNumber(n.quantity)}{' '}
                            {n.unit}
                          </td>
                          <td>
                            <StatusBadge value={n.status} />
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

        <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-header py-3 d-flex justify-content-between align-items-center">
              <h2 className="h6 mb-0 fw-semibold">Latest Resource Offers</h2>
              <Link to="/coordinator/catalogue" className="small text-decoration-none rl-text-accent">
                View Catalogue
              </Link>
            </div>
            <div className="card-body p-0">
              {metrics.activeOffers.length === 0 ? (
                <EmptyState title="No active offers available" />
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0 rl-table">
                    <thead className="table-light">
                      <tr>
                        <th>Offer</th>
                        <th>Partner</th>
                        <th>Remaining</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.activeOffers.slice(0, 5).map((o) => (
                        <tr key={o.offer_id}>
                          <td>
                            <div className="fw-medium">
                              #{o.offer_id} {o.category}
                            </div>
                            <div className="small text-muted">{o.area}</div>
                          </td>
                          <td className="small">{o.organization_name}</td>
                          <td className="small">
                            {formatNumber(o.remaining_quantity)} {o.unit}
                          </td>
                          <td>
                            <StatusBadge value={o.status} />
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
      </div>

      {/* Allocation Activity, Volunteer Delivery Activity & Recent Audit Timeline */}
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-header py-3 d-flex justify-content-between align-items-center">
              <h2 className="h6 mb-0 fw-semibold">Recent Allocations & Volunteer Deliveries</h2>
              <Link to="/coordinator/dispatches" className="small text-decoration-none rl-text-accent">
                Dispatches
              </Link>
            </div>
            <div className="card-body p-0">
              {dispatches.length === 0 ? (
                <EmptyState title="No volunteer deliveries yet" />
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0 rl-table">
                    <thead className="table-light">
                      <tr>
                        <th>Dispatch</th>
                        <th>Volunteer</th>
                        <th>Qty</th>
                        <th>Planned</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dispatches.slice(0, 5).map((d) => (
                        <tr key={d.dispatch_id}>
                          <td>
                            <div className="fw-medium">#{d.dispatch_id}</div>
                            <div className="small text-muted">{d.category}</div>
                          </td>
                          <td className="small">{d.volunteer_name}</td>
                          <td className="small">
                            {formatNumber(d.assigned_quantity)} {d.unit}
                          </td>
                          <td className="small">{formatDateTime(d.planned_at)}</td>
                          <td>
                            <StatusBadge value={d.status} />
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

        <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-header py-3 d-flex justify-content-between align-items-center">
              <h2 className="h6 mb-0 fw-semibold">Recent Activity Timeline</h2>
              <Link to="/coordinator/timeline" className="small text-decoration-none rl-text-accent">
                Full Timeline
              </Link>
            </div>
            <div className="card-body">
              <ActivityTimeline events={audits.slice(0, 4)} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CoordinatorDashboardPage
