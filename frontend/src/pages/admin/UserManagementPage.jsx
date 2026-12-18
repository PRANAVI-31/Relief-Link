import { Search } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import EmptyState from '../../components/common/EmptyState'
import StatusBadge from '../../components/common/StatusBadge'
import { ACCOUNT_STATUSES, USER_ROLES } from '../../constants/enums'
import { useToast } from '../../hooks/useToast'
import { adminService } from '../../services/adminService'
import { formatDateTime } from '../../utils/formatters'

/**
 * Admin user account governance (`users`).
 */
function UserManagementPage() {
  const { showSuccess, showApiError } = useToast()
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  const reloadUsers = useCallback(() => {
    setLoading(true)
    setRefreshKey((k) => k + 1)
  }, [])

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = await adminService.getUsers()
        if (active) setUsers(data)
      } catch (err) {
        if (active) showApiError(err, 'Failed to load users')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [refreshKey, showApiError])

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false
      if (
        search.trim() &&
        !`${u.full_name} ${u.email}`.toLowerCase().includes(search.trim().toLowerCase())
      ) {
        return false
      }
      return true
    })
  }, [users, roleFilter, search])

  const handleStatusChange = async (userId, account_status) => {
    try {
      await adminService.updateUserAccountStatus(userId, account_status)
      showSuccess(`User #${userId} status updated to ${account_status}.`)
      reloadUsers()
    } catch (err) {
      showApiError(err, 'Status update failed')
    }
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="h3 mb-1 fw-bold">User & Account Governance</h1>
        <p className="text-muted small mb-0">
          Monitor registered user accounts and manage account status (ACTIVE, INACTIVE, BLOCKED).
        </p>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="row g-2 mb-3">
            <div className="col-md-5">
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-white">
                  <Search size={14} />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-3">
              <select
                className="form-select form-select-sm"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="">All Roles</option>
                {USER_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-4 text-muted">Loading users...</div>
          ) : filtered.length === 0 ? (
            <EmptyState title="No users found" />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 rl-table">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Name & Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th className="text-end">Set Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u.user_id}>
                      <td className="fw-semibold">#{u.user_id}</td>
                      <td className="small">
                        <div className="fw-medium">{u.full_name}</div>
                        <div className="text-muted">{u.email}</div>
                      </td>
                      <td className="small">{u.phone_number}</td>
                      <td>
                        <StatusBadge value={u.role} />
                      </td>
                      <td>
                        <StatusBadge value={u.account_status} />
                      </td>
                      <td className="small">{formatDateTime(u.created_at)}</td>
                      <td className="text-end">
                        <select
                          className="form-select form-select-sm d-inline-block w-auto"
                          value={u.account_status}
                          onChange={(e) => handleStatusChange(u.user_id, e.target.value)}
                        >
                          {ACCOUNT_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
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

export default UserManagementPage
