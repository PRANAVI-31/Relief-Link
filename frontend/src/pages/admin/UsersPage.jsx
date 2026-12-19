import { useCallback, useEffect, useState } from 'react';
import { usersApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  EmptyState,
  ErrorAlert,
  LoadingState,
  Pagination,
  RoleBadge,
  StatusBadge,
  formatDateTime,
} from '../../components/ui';

export function UsersPage() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ role: '', accountStatus: '', q: '', page: 0 });

  const load = useCallback(async (f = filters) => {
    setLoading(true);
    setError(null);
    try {
      const res = await usersApi.list({
        role: f.role,
        accountStatus: f.accountStatus,
        q: f.q,
        page: f.page,
        size: 15,
      });
      setData(res);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load(filters);
  }, [filters.page]); // eslint-disable-line react-hooks/exhaustive-deps

  const changeStatus = async (userId, accountStatus) => {
    try {
      await usersApi.updateStatus(userId, accountStatus);
      toast.success(`User #${userId} status updated to ${accountStatus}.`);
      load(filters);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>User Management</h1>
          <p className="page-subtitle">Manage registered accounts and activation status.</p>
        </div>
      </div>

      <form
        className="filters-bar"
        onSubmit={(e) => {
          e.preventDefault();
          const next = { ...filters, page: 0 };
          setFilters(next);
          load(next);
        }}
      >
        <div className="field">
          <label>Role</label>
          <select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })}>
            <option value="">All</option>
            <option value="ADMIN">ADMIN</option>
            <option value="COORDINATOR">COORDINATOR</option>
            <option value="PARTNER">PARTNER</option>
            <option value="VOLUNTEER">VOLUNTEER</option>
          </select>
        </div>
        <div className="field">
          <label>Status</label>
          <select value={filters.accountStatus} onChange={(e) => setFilters({ ...filters, accountStatus: e.target.value })}>
            <option value="">All</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="BLOCKED">BLOCKED</option>
          </select>
        </div>
        <div className="field">
          <label>Search</label>
          <input value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} placeholder="Name or email" />
        </div>
        <button type="submit" className="btn btn-primary">Apply</button>
      </form>

      <ErrorAlert error={error} />

      <div className="card card-flush">
        {loading ? (
          <LoadingState />
        ) : !data?.content?.length ? (
          <EmptyState message="No users found." />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.content.map((u) => (
                    <tr key={u.userId}>
                      <td>#{u.userId}</td>
                      <td>
                        <strong>{u.fullName}</strong>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{u.email}</div>
                      </td>
                      <td>{u.phoneNumber}</td>
                      <td><RoleBadge role={u.role} /></td>
                      <td><StatusBadge status={u.accountStatus} /></td>
                      <td style={{ fontSize: '0.78rem' }}>{formatDateTime(u.createdAt)}</td>
                      <td>
                        {u.userId === me?.userId ? (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>You</span>
                        ) : (
                          <div className="actions-cell">
                            {u.accountStatus !== 'ACTIVE' && (
                              <button type="button" className="btn btn-success btn-sm" onClick={() => changeStatus(u.userId, 'ACTIVE')}>
                                Activate
                              </button>
                            )}
                            {u.accountStatus === 'ACTIVE' && (
                              <button type="button" className="btn btn-secondary btn-sm" onClick={() => changeStatus(u.userId, 'INACTIVE')}>
                                Deactivate
                              </button>
                            )}
                            {u.accountStatus !== 'BLOCKED' && (
                              <button type="button" className="btn btn-danger btn-sm" onClick={() => changeStatus(u.userId, 'BLOCKED')}>
                                Block
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination data={data} onPageChange={(page) => setFilters((f) => ({ ...f, page }))} />
          </>
        )}
      </div>
    </div>
  );
}
