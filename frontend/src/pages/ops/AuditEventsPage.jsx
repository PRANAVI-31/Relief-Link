import { useCallback, useEffect, useState } from 'react';
import { auditApi } from '../../api/endpoints';
import { EmptyState, ErrorAlert, LoadingState, Pagination, formatDateTime } from '../../components/ui';

export function AuditEventsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ entityType: '', entityId: '', action: '', page: 0 });

  const load = useCallback(async (f = filters) => {
    setLoading(true);
    setError(null);
    try {
      const res = await auditApi.list({
        entityType: f.entityType,
        entityId: f.entityId,
        action: f.action,
        page: f.page,
        size: 20,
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

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Immutable Audit Trail</h1>
          <p className="page-subtitle">Read-only record of all server-side authentication, verification, allocation, and dispatch events.</p>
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
          <label>Entity Type</label>
          <input value={filters.entityType} onChange={(e) => setFilters({ ...filters, entityType: e.target.value })} placeholder="e.g., ALLOCATION" />
        </div>
        <div className="field">
          <label>Entity ID</label>
          <input type="number" value={filters.entityId} onChange={(e) => setFilters({ ...filters, entityId: e.target.value })} />
        </div>
        <div className="field">
          <label>Action</label>
          <input value={filters.action} onChange={(e) => setFilters({ ...filters, action: e.target.value })} placeholder="e.g., VERIFIED" />
        </div>
        <button type="submit" className="btn btn-primary">Apply</button>
      </form>

      <ErrorAlert error={error} />

      <div className="card card-flush">
        {loading ? (
          <LoadingState />
        ) : !data?.content?.length ? (
          <EmptyState message="No audit events found." />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Timestamp</th>
                    <th>Actor</th>
                    <th>Action</th>
                    <th>Entity</th>
                    <th>Description</th>
                    <th>IP</th>
                  </tr>
                </thead>
                <tbody>
                  {data.content.map((e) => (
                    <tr key={e.auditId}>
                      <td>#{e.auditId}</td>
                      <td style={{ fontSize: '0.78rem', whiteSpace: 'nowrap' }}>{formatDateTime(e.createdAt)}</td>
                      <td>
                        <strong>{e.actorName}</strong>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{e.actorRole}</div>
                      </td>
                      <td><span className="badge badge-info">{e.action}</span></td>
                      <td style={{ fontSize: '0.8rem' }}>{e.entityType} #{e.entityId ?? '—'}</td>
                      <td style={{ fontSize: '0.82rem' }}>{e.description}</td>
                      <td style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{e.ipAddress || '—'}</td>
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
