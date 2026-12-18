/**
 * Reusable KPI summary card for role dashboards.
 */
function KpiCard({ label, value, subtitle, icon: Icon, variant = 'primary' }) {
  return (
    <div className="card border-0 shadow-sm h-100">
      <div className="card-body d-flex align-items-center justify-content-between gap-3">
        <div>
          <div className="text-muted small fw-medium">{label}</div>
          <div className="fs-3 fw-bold mt-1">{value}</div>
          {subtitle && <div className="text-muted small mt-1">{subtitle}</div>}
        </div>
        {Icon && (
          <div className={`p-3 rounded-3 bg-${variant} bg-opacity-10 text-${variant}`}>
            <Icon size={24} />
          </div>
        )}
      </div>
    </div>
  )
}

export default KpiCard
