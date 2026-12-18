import { ShieldAlert } from 'lucide-react'

/**
 * Mandatory safety disclaimer matching exact problem statement requirements.
 */
function SafetyNotice({ compact = false }) {
  return (
    <div
      className={`rl-safety-bar ${compact ? 'py-1 px-3 small' : 'py-2 px-3'}`}
      role="alert"
    >
      <div className="container-fluid d-flex align-items-center justify-content-center gap-2 text-center">
        <ShieldAlert size={compact ? 15 : 18} className="flex-shrink-0 text-danger" />
        <span>
          ReliefLink supports non-emergency community aid coordination. For urgent life-threatening
          emergencies, contact official emergency services immediately. This platform does not
          replace emergency response services.
        </span>
      </div>
    </div>
  )
}

export default SafetyNotice
