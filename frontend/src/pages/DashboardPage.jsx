import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { auditApi, dashboardApi, partnersApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { EmptyState, ErrorAlert, Icon, LoadingState, StatCard, StatusBadge, formatDateTime } from '../components/ui';

function labelize(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase());
}

export function DashboardPage() {
  const { user, hasRole } = useAuth();
  const isAdmin = hasRole('ADMIN');
  const isCoordinator = hasRole('COORDINATOR');

  const [roleDash, setRoleDash] = useState(null);
  const [situation, setSituation] = useState(null);
  const [recentPartners, setRecentPartners] = useState([]);
  const [recentAudits, setRecentAudits] = useState([]);
  const [totalAudits, setTotalAudits] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        if (isAdmin) {
          const [meData, partnersRes, auditsRes] = await Promise.all([
            dashboardApi.me(),
            partnersApi.list({ page: 0, size: 5 }),
            auditApi.list({ page: 0, size: 5 }),
          ]);
          if (!active) return;
          setRoleDash(meData);
          setRecentPartners(partnersRes.content || []);
          setRecentAudits(auditsRes.content || []);
          setTotalAudits(auditsRes.totalElements || 0);
        } else if (isCoordinator) {
          const [meData, sitData] = await Promise.all([
            dashboardApi.me(),
            dashboardApi.situation(),
          ]);
          if (!active) return;
          setRoleDash(meData);
          setSituation(sitData);
        } else {
          const meData = await dashboardApi.me();
          if (!active) return;
          setRoleDash(meData);
        }
      } catch (err) {
        if (active) setError(err);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [isAdmin, isCoordinator]);

  if (loading) return <LoadingState label="Loading dashboard…" />;

  const metrics = roleDash?.metrics || {};

  // Admin Governance Dashboard (matches reference screenshot 1)
  if (isAdmin) {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1>Admin Governance Dashboard</h1>
            <p className="page-subtitle">
              Review partner organization verifications, coordinator applications, volunteer applications, user accounts, and audit logs.
            </p>
          </div>
        </div>

        <ErrorAlert error={error} />

        <div className="grid-stats-4">
          <StatCard
            label="Pending Partner Reviews"
            value={metrics.pendingPartnerVerifications ?? 0}
            subtitle={`${metrics.verifiedPartners ?? 0} verified partners`}
            accent="warning"
            icon={Icon.building}
          />
          <StatCard
            label="Pending Coordinator Apps"
            value={metrics.pendingCoordinatorApplications ?? 0}
            subtitle="Coordinator verification queue"
            accent="primary"
            icon={Icon.clipboardCheck}
          />
          <StatCard
            label="Active Users"
            value={metrics.totalUsers ?? 0}
            subtitle="Registered platform accounts"
            accent="info"
            icon={Icon.users}
          />
          <StatCard
            label="Audit Events"
            value={totalAudits}
            subtitle="Immutable system trail"
            accent="success"
            icon={Icon.activity}
          />
        </div>

        <div className="grid-2">
          <div className="card card-flush">
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontSize: '1rem' }}>Partner Applications Queue</h2>
              <Link to="/admin/partners" className="card-action-link">Review All</Link>
            </div>
            {recentPartners.length === 0 ? (
              <EmptyState message="No partner organizations registered yet." />
            ) : (
              <div className="feed-list">
                {recentPartners.map((p) => (
                  <div key={p.partnerId} className="feed-item">
                    <div style={{ minWidth: 0 }}>
                      <div className="feed-title">{p.organizationName}</div>
                      <div className="feed-meta">
                        {p.applicationNumber} · {p.serviceArea || p.city}
                      </div>
                    </div>
                    <StatusBadge status={p.verificationStatus} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card card-flush">
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontSize: '1rem' }}>Recent Audit Events</h2>
              <Link to="/audit-events" className="card-action-link">Full Audit Log</Link>
            </div>
            {recentAudits.length === 0 ? (
              <EmptyState message="No audit events recorded yet." />
            ) : (
              <div className="feed-list">
                {recentAudits.map((e) => (
                  <div key={e.auditId} className="feed-item" style={{ alignItems: 'flex-start' }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                        <span className="feed-action-code">{e.action}</span>
                        <span className="feed-time">{formatDateTime(e.createdAt)}</span>
                      </div>
                      <div className="feed-meta" style={{ marginTop: 4 }}>{e.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const urgencyEntries = situation?.needsByUrgency ? Object.entries(situation.needsByUrgency) : [];
  const maxUrgency = Math.max(1, ...urgencyEntries.map(([, v]) => Number(v) || 0));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome, {user?.fullName}</h1>
          <p className="page-subtitle">
            Live {user?.role} workspace overview powered by verified ReliefLink records.
          </p>
          {isCoordinator && metrics.assignedRegion && (
            <div style={{ marginTop: 8 }}>
              <span className="badge badge-primary">Assigned Region: {metrics.assignedRegion}</span>
            </div>
          )}
        </div>
        <div className="header-actions">
          {isCoordinator && (
            <>
              <Link to="/requests" className="btn btn-primary btn-sm">Request Resources</Link>
              <Link to="/needs" className="btn btn-secondary btn-sm">Manage Needs</Link>
              <Link to="/reports" className="btn btn-secondary btn-sm">Fulfilment Report</Link>
            </>
          )}
          {hasRole('PARTNER') && (
            <>
              <Link to="/partner/requests" className="btn btn-primary btn-sm">Coordinator Requests</Link>
              <Link to="/partner/offers" className="btn btn-secondary btn-sm">My Offers</Link>
              <Link to="/partner/organization" className="btn btn-secondary btn-sm">My Organization</Link>
            </>
          )}
          {hasRole('VOLUNTEER') && (
            <>
              <Link to="/dispatches" className="btn btn-primary btn-sm">My Dispatch Tasks</Link>
              <Link to="/volunteer/profile" className="btn btn-secondary btn-sm">My Profile</Link>
            </>
          )}
        </div>
      </div>

      <ErrorAlert error={error} />

      {hasRole('PARTNER') && metrics.organizationRegistered === false && (
        <div className="alert alert-warning">
          You have not registered your partner organization yet.{' '}
          <Link to="/partner/organization"><strong>Register your organization</strong></Link> to start verification and publish resource offers.
        </div>
      )}

      {hasRole('PARTNER') && metrics.organizationRegistered && (
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="card-header" style={{ marginBottom: 0 }}>
            <div>
              <h3>{metrics.organizationName}</h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                Partner ID #{metrics.partnerId}
              </p>
            </div>
            <StatusBadge status={metrics.verificationStatus} />
          </div>
        </div>
      )}

      {isCoordinator && situation ? (
        <>
          <div className="grid-stats-4">
            <StatCard label="Open Needs" value={situation.openNeedsCount} subtitle={`${situation.pendingNeedsCount} pending · ${situation.verifiedNeedsCount} verified`} accent="primary" icon={Icon.clipboardList} />
            <StatCard label="Active Offers" value={situation.activeOffersCount} subtitle={`${situation.totalOfferRemainingUnits} units remaining`} accent="info" icon={Icon.packageBox} />
            <StatCard label="Fulfilled Needs" value={situation.fulfilledNeedsCount} subtitle={`${situation.partiallyFulfilledNeedsCount} partially fulfilled`} accent="success" icon={Icon.checkCircle} />
            <StatCard label="Overdue Dispatches" value={situation.overdueDispatchesCount} subtitle={`${situation.pendingDeliveryProofs} proofs pending`} accent={situation.overdueDispatchesCount > 0 ? 'danger' : 'success'} icon={Icon.truck} />
          </div>

          <div className="grid-stats">
            <StatCard label="Pending Intake" value={situation.pendingPublicSubmissions} accent="warning" icon={Icon.inbox} />
            <StatCard label="Pending Proofs" value={situation.pendingDeliveryProofs} accent="warning" icon={Icon.fileCheck} />
            <StatCard label="Active Allocations" value={situation.activeAllocationsCount} accent="info" icon={Icon.gitBranch} />
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-header"><h2>Open Needs by Urgency</h2></div>
              {urgencyEntries.length === 0 ? (
                <EmptyState message="No open needs right now." />
              ) : (
                ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((u) => {
                  const val = Number(situation.needsByUrgency?.[u] || 0);
                  const pct = Math.round((val / maxUrgency) * 100);
                  return (
                    <div key={u} className="bar-row">
                      <span className="bar-label">{u}</span>
                      <div className="bar-track">
                        <div className={`bar-fill ${u.toLowerCase()}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="bar-value">{val}</span>
                    </div>
                  );
                })
              )}
            </div>

            <div className="card card-flush">
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                <h2 style={{ fontSize: '1.02rem' }}>Category Snapshot</h2>
              </div>
              {!situation.byCategory?.length ? (
                <EmptyState message="No category activity recorded yet." />
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th>Open Qty</th>
                        <th>Offer Balance</th>
                        <th>Verified Delivered</th>
                      </tr>
                    </thead>
                    <tbody>
                      {situation.byCategory.map((c) => (
                        <tr key={c.category}>
                          <td><strong>{c.category}</strong></td>
                          <td>{c.openNeedsQty}</td>
                          <td>{c.availableOfferRemainingQty}</td>
                          <td>{c.verifiedDeliveredQty}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="grid-stats">
          {Object.entries(metrics)
            .filter(([k, v]) => typeof v === 'number' || (typeof v === 'string' && !['organizationName'].includes(k)))
            .map(([k, v]) => (
              <StatCard
                key={k}
                label={labelize(k)}
                value={typeof v === 'string' ? v.replace(/_/g, ' ') : v}
                accent="primary"
                icon={Icon.activity}
              />
            ))}
        </div>
      )}
    </div>
  );
}
