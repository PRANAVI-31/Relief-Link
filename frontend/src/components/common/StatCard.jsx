/**
 * Dark-themed KPI summary card with subtle hover animation and teal/emerald accents.
 */
function StatCard({ label, value, subtitle, icon: Icon, variant = 'primary' }) {
  return (
    <div className="card rl-card rl-card-hover h-100">
      <div className="card-body d-flex align-items-center justify-content-between gap-3">
        <div>
          <div className="text-muted small fw-medium">{label}</div>
          <div className="fs-3 fw-bold mt-1 text-white">{value}</div>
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

export default StatCard
