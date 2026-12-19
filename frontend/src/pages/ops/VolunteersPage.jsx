import { useCallback, useEffect, useState } from 'react';
import { volunteersApi } from '../../api/endpoints';
import {
  EmptyState,
  ErrorAlert,
  Icon,
  LoadingState,
  Modal,
  Pagination,
  StatCard,
  StatusBadge,
  formatDateTime,
} from '../../components/ui';

export function VolunteersPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ availabilityStatus: '', city: '', q: '', page: 0 });

  const [activity, setActivity] = useState(null);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityErr, setActivityErr] = useState(null);

  const load = useCallback(async (f = filters) => {
    setLoading(true);
    setError(null);
    try {
      const res = await volunteersApi.list({
        availabilityStatus: f.availabilityStatus,
        city: f.city,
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

  const openActivity = async (v) => {
    setActivity({ fullName: v.fullName, userId: v.userId });
    setActivityLoading(true);
    setActivityErr(null);
    try {
      const res = await volunteersApi.activity(v.userId);
      setActivity(res);
    } catch (err) {
      setActivityErr(err);
    } finally {
      setActivityLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Volunteers &amp; Action Tracking</h1>
          <p className="page-subtitle">
            Find available volunteers, monitor live task workload, and inspect each volunteer&apos;s delivery history and action log.
          </p>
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
          <label>Availability</label>
          <select value={filters.availabilityStatus} onChange={(e) => setFilters({ ...filters, availabilityStatus: e.target.value })}>
            <option value="">All</option>
            <option value="AVAILABLE">AVAILABLE</option>
            <option value="UNAVAILABLE">UNAVAILABLE</option>
          </select>
        </div>
        <div className="field">
          <label>City</label>
          <input value={filters.city} onChange={(e) => setFilters({ ...filters, city: e.target.value })} placeholder="City" />
        </div>
        <div className="field">
          <label>Search (skills / name)</label>
          <input value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} placeholder="Search" />
        </div>
        <button type="submit" className="btn btn-primary">Apply</button>
      </form>

      <ErrorAlert error={error} />

      <div className="card card-flush">
        {loading ? (
          <LoadingState />
        ) : !data?.content?.length ? (
          <EmptyState message="No volunteer profiles found." />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Volunteer</th>
                    <th>Location &amp; Skills</th>
                    <th>Task Progress</th>
                    <th>Availability</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.content.map((v) => (
                    <tr key={v.profileId}>
                      <td>
                        <strong>{v.fullName}</strong>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {v.email} · {v.phoneNumber}
                        </div>
                      </td>
                      <td>
                        <div>{[v.city, v.state].filter(Boolean).join(', ') || '—'}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{v.skills || '—'}</div>
                      </td>
                      <td style={{ fontSize: '0.8rem' }}>
                        <div>
                          <strong>{v.assignedTaskCount ?? 0}</strong> assigned ·{' '}
                          <span style={{ color: 'var(--warning)' }}>{v.activeTaskCount ?? 0} active</span>
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          <span style={{ color: 'var(--success)' }}>{v.deliveredTaskCount ?? 0} delivered</span>
                          {' · '}
                          <span style={{ color: 'var(--danger)' }}>{v.declinedTaskCount ?? 0} declined</span>
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={v.availabilityStatus} />
                        <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: 3 }}>
                          {v.availability || '—'}
                        </div>
                      </td>
                      <td>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => openActivity(v)}>
                          Track Activity
                        </button>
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

      {activity && (
        <Modal
          large
          title={`Volunteer Activity — ${activity.fullName}`}
          onClose={() => setActivity(null)}
          footer={
            <button type="button" className="btn btn-secondary" onClick={() => setActivity(null)}>Close</button>
          }
        >
          <ErrorAlert error={activityErr} />
          {activityLoading ? (
            <LoadingState label="Loading volunteer activity…" />
          ) : (
            <>
              <div className="grid-stats" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(135px, 1fr))' }}>
                <StatCard label="Assigned" value={activity.totalAssigned} accent="primary" icon={Icon.clipboardList} />
                <StatCard label="In Progress" value={(activity.acceptedCount ?? 0) + (activity.pickedUpCount ?? 0)} accent="warning" icon={Icon.truck} />
                <StatCard label="Delivered" value={activity.deliveredCount} accent="info" icon={Icon.packageBox} />
                <StatCard label="Verified" value={activity.verifiedDeliveriesCount} accent="success" icon={Icon.checkCircle} />
                <StatCard label="Overdue / Declined" value={`${activity.overdueCount ?? 0} / ${activity.declinedCount ?? 0}`} accent={activity.overdueCount > 0 ? 'danger' : 'default'} icon={Icon.activity} />
              </div>

              <h3 style={{ fontSize: '0.96rem', marginBottom: 10 }}>Dispatch Task History</h3>
              {!activity.tasks?.length ? (
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 18 }}>
                  No dispatch tasks assigned to this volunteer yet.
                </p>
              ) : (
                <div className="table-wrap" style={{ marginBottom: 18, border: '1px solid var(--border)', borderRadius: 10 }}>
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Route (Pickup → Drop)</th>
                        <th>Cargo</th>
                        <th>Status</th>
                        <th>Timeline</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activity.tasks.map((t) => (
                        <tr key={t.dispatchId}>
                          <td>#{t.dispatchId}</td>
                          <td style={{ fontSize: '0.78rem' }}>
                            <div><strong>From:</strong> {t.partnerName || '—'}</div>
                            <div><strong>To:</strong> {t.area}</div>
                          </td>
                          <td style={{ fontSize: '0.8rem' }}>{t.assignedQuantity} {t.unit} · {t.category}</td>
                          <td>
                            <StatusBadge status={t.status} />
                            {t.overdue && (
                              <div style={{ marginTop: 3 }}><span className="badge badge-danger">Overdue</span></div>
                            )}
                          </td>
                          <td style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                            {t.acceptedAt && <div>Accepted: {formatDateTime(t.acceptedAt)}</div>}
                            {t.pickedUpAt && <div>Picked up: {formatDateTime(t.pickedUpAt)}</div>}
                            {t.deliveredAt && <div>Delivered: {formatDateTime(t.deliveredAt)}</div>}
                            {t.declinedAt && <div>Declined: {formatDateTime(t.declinedAt)}</div>}
                            {!t.acceptedAt && !t.pickedUpAt && !t.deliveredAt && !t.declinedAt && (
                              <div>Planned: {formatDateTime(t.plannedAt)}</div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <h3 style={{ fontSize: '0.96rem', marginBottom: 10 }}>Recent Volunteer Action Log</h3>
              {!activity.recentActions?.length ? (
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>No recorded audit actions yet.</p>
              ) : (
                <div className="feed-list" style={{ border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
                  {activity.recentActions.map((e) => (
                    <div key={e.auditId} className="feed-item" style={{ alignItems: 'flex-start' }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                          <span className="feed-action-code">{e.action}</span>
                          <span className="feed-time">{formatDateTime(e.createdAt)}</span>
                        </div>
                        <div className="feed-meta">{e.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
