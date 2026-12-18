import { Activity, CheckCircle2, Clock, Download, FileSpreadsheet, Info, PieChart } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import EmptyState from '../../components/common/EmptyState'
import KpiCard from '../../components/common/KpiCard'
import StatusBadge from '../../components/common/StatusBadge'
import { COMMON_CATEGORIES } from '../../constants/enums'
import { useToast } from '../../hooks/useToast'
import { reportService } from '../../services/reportService'
import { exportToCsv, formatDateTime, formatNumber } from '../../utils/formatters'

/**
 * Verified Fulfilment Report, SDG alignment measurement view, CSV export, and Audit Events timeline.
 */
function FulfilmentReportsPage() {
  const { showApiError } = useToast()
  const [filters, setFilters] = useState({
    area: '',
    category: '',
    from: '',
    to: '',
  })
  const [report, setReport] = useState(null)
  const [auditEvents, setAuditEvents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [rep, audits] = await Promise.all([
          reportService.getFulfilmentReport(filters),
          reportService.getAuditEvents(),
        ])
        if (!active) return
        setReport(rep)
        setAuditEvents(audits)
      } catch (err) {
        if (active) showApiError(err, 'Failed to load fulfilment report')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [filters, showApiError])

  const handleExportCsv = () => {
    if (!report?.needs?.length) return
    exportToCsv(
      `relieflink-fulfilment-${new Date().toISOString().slice(0, 10)}.csv`,
      report.needs.map((n) => ({
        need_id: n.need_id,
        category: n.category,
        area: n.area,
        urgency: n.urgency,
        status: n.status,
        requested_quantity: n.quantity,
        allocated_quantity: n.allocated_quantity ?? 0,
        unit: n.unit,
        created_at: n.created_at,
      })),
    )
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h1 className="h3 mb-1 fw-bold">Fulfilment Reports & Audit Timeline</h1>
          <p className="text-muted small mb-0">
            Verified operational reporting based strictly on recorded platform events.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-success btn-sm d-flex align-items-center gap-1"
          disabled={!report?.needs?.length}
          onClick={handleExportCsv}
        >
          <Download size={15} />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="alert alert-light border d-flex gap-2 align-items-start small mb-0">
        <Info size={18} className="text-primary flex-shrink-0 mt-1" />
        <div>
          <strong>SDG 11, SDG 13 & SDG 17 Measurement Rule:</strong> Figures below reflect actual
          recorded platform events (<code>aid_needs</code>, <code>allocations</code>, and{' '}
          <code>delivery_proof</code> verified by coordinators). They measure coordination activity
          only and do not make unverified claims of broader societal outcomes.
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Area Filter</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="e.g. Ward 4"
                value={filters.area}
                onChange={(e) => setFilters((p) => ({ ...p, area: e.target.value }))}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Category</label>
              <select
                className="form-select form-select-sm"
                value={filters.category}
                onChange={(e) => setFilters((p) => ({ ...p, category: e.target.value }))}
              >
                <option value="">All Categories</option>
                {COMMON_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">From Date</label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={filters.from}
                onChange={(e) => setFilters((p) => ({ ...p, from: e.target.value }))}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">To Date</label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={filters.to}
                onChange={(e) => setFilters((p) => ({ ...p, to: e.target.value }))}
              />
            </div>
            <div className="col-md-2">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm w-100"
                onClick={() => setFilters({ area: '', category: '', from: '', to: '' })}
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-4 text-muted">Generating report...</div>
      ) : (
        <>
          <div className="row g-3">
            <div className="col-sm-6 col-xl-2">
              <KpiCard
                label="Pending Needs"
                value={formatNumber(
                  (report?.needs || []).filter((n) => n.status === 'PENDING').length,
                )}
                icon={Clock}
                variant="warning"
              />
            </div>
            <div className="col-sm-6 col-xl-2">
              <KpiCard
                label="Verified Open"
                value={formatNumber(report?.summary?.verified_needs)}
                icon={Activity}
                variant="info"
              />
            </div>
            <div className="col-sm-6 col-xl-3">
              <KpiCard
                label="Partially Fulfilled"
                value={formatNumber(
                  (report?.needs || []).filter(
                    (n) =>
                      n.status === 'VERIFIED' &&
                      (n.allocated_quantity || 0) > 0 &&
                      (n.allocated_quantity || 0) < n.quantity,
                  ).length,
                )}
                icon={PieChart}
                variant="primary"
              />
            </div>
            <div className="col-sm-6 col-xl-2">
              <KpiCard
                label="Fulfilled Needs"
                value={formatNumber(report?.summary?.fulfilled_needs)}
                icon={CheckCircle2}
                variant="success"
              />
            </div>
            <div className="col-sm-6 col-xl-3">
              <KpiCard
                label="Verified Deliveries"
                value={formatNumber(report?.summary?.verified_deliveries)}
                icon={FileSpreadsheet}
                variant="success"
              />
            </div>
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white py-3">
              <h2 className="h6 mb-0 fw-semibold">
                Verified Fulfilment vs Allocated vs Requested Quantities
              </h2>
            </div>
            <div className="card-body">
              {report?.by_category?.length > 0 ? (
                <div style={{ width: '100%', height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={report.by_category}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#233040" />
                      <XAxis dataKey="category" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                      <YAxis tick={{ fill: '#94a3b8' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#111720',
                          borderColor: '#233040',
                          color: '#f1f5f9',
                        }}
                      />
                      <Legend />
                      <Bar dataKey="total_needed" name="Requested" fill="#64748b" />
                      <Bar dataKey="allocated" name="Allocated" fill="#06b6d4" />
                      <Bar dataKey="verified_fulfilled" name="Verified Delivered" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState title="No records match the selected filters" />
              )}
            </div>
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white py-3">
              <h2 className="h6 mb-0 fw-semibold">Immutable Audit Timeline</h2>
            </div>
            <div className="card-body p-0">
              {auditEvents.length === 0 ? (
                <EmptyState title="No audit events recorded yet" />
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0 rl-table">
                    <thead className="table-light">
                      <tr>
                        <th>ID</th>
                        <th>Actor</th>
                        <th>Action</th>
                        <th>Entity</th>
                        <th>Description</th>
                        <th>Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditEvents.slice(0, 20).map((ev) => (
                        <tr key={ev.audit_id}>
                          <td className="small fw-semibold">#{ev.audit_id}</td>
                          <td className="small">
                            <div>{ev.actor_name || `User #${ev.actor_id}`}</div>
                            {ev.actor_role && <StatusBadge value={ev.actor_role} />}
                          </td>
                          <td>
                            <code className="small">{ev.action}</code>
                          </td>
                          <td className="small">
                            {ev.entity_type} {ev.entity_id ? `#${ev.entity_id}` : ''}
                          </td>
                          <td className="small">{ev.description}</td>
                          <td className="small">{formatDateTime(ev.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default FulfilmentReportsPage
