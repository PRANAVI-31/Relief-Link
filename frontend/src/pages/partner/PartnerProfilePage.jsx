import { UserCog } from 'lucide-react'
import StatusBadge from '../../components/common/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { formatDateTime } from '../../utils/formatters'

/**
 * Partner user account summary (`users`).
 */
function PartnerProfilePage() {
  const { user } = useAuth()

  return (
    <div className="card p-4">
      <div className="d-flex align-items-center gap-2 mb-3">
        <UserCog size={22} className="rl-text-accent" />
        <h1 className="h4 mb-0 fw-bold">Partner Account Profile</h1>
      </div>
      <div className="row g-3 small">
        <div className="col-md-4">
          <div className="text-muted">Full Name</div>
          <div className="fw-semibold">{user?.full_name}</div>
        </div>
        <div className="col-md-4">
          <div className="text-muted">Email</div>
          <div className="fw-semibold">{user?.email}</div>
        </div>
        <div className="col-md-4">
          <div className="text-muted">Phone Number</div>
          <div className="fw-semibold">{user?.phone_number}</div>
        </div>
        <div className="col-md-4">
          <div className="text-muted">Role</div>
          <StatusBadge value={user?.role} />
        </div>
        <div className="col-md-4">
          <div className="text-muted">Account Status</div>
          <StatusBadge value={user?.account_status} />
        </div>
        <div className="col-md-4">
          <div className="text-muted">Created At</div>
          <div>{formatDateTime(user?.created_at)}</div>
        </div>
      </div>
    </div>
  )
}

export default PartnerProfilePage
