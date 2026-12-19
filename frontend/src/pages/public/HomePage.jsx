import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { EmptyState, ErrorAlert, Icon, LoadingState, StatusBadge } from '../../components/ui';

const STEPS = [
  { num: 'Step 1', title: 'Community Needs', desc: 'Public intake or coordinator entry.', icon: Icon.clipboardList },
  { num: 'Step 2', title: 'Coordinator Verification', desc: 'Duplicate & urgency screening.', icon: Icon.clipboardCheck },
  { num: 'Step 3', title: 'Partner Resource Offers', desc: 'Verified NGOs publish inventory.', icon: Icon.building },
  { num: 'Step 4', title: 'Resource Allocation', desc: 'Quantity-balanced reservations.', icon: Icon.gitBranch },
  { num: 'Step 5', title: 'Volunteer Assignment', desc: 'Planned pickup & field dispatch.', icon: Icon.truck },
  { num: 'Step 6', title: 'Delivery Confirmation', desc: 'Proof review & fulfilment.', icon: Icon.checkCircle },
];

export function HomePage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [area, setArea] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async (a = area, c = category) => {
    setLoading(true);
    setError(null);
    try {
      const data = await publicApi.summary({ area: a, category: c });
      setSummary(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [area, category]);

  useEffect(() => {
    load('', '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <section className="hero">
        <div>
          <span className="hero-pill">
            {Icon.heartPulse}
            Humanitarian Resource Coordination Platform
          </span>
          <h1>
            Relief<span className="brand-accent">Link</span>
          </h1>
          <div className="hero-tagline">
            Coordinate verified needs, available supplies and field delivery.
          </div>
          <p>
            A role-based coordination workspace connecting verified NGO partners, field coordinators,
            and volunteers with full auditability, balance-safe allocations, and privacy-preserving public views.
          </p>
          <div className="header-actions">
            {user ? (
              <Link to="/dashboard" className="btn btn-light">
                Open {user.role} Workspace {Icon.arrowRight}
              </Link>
            ) : (
              <>
                <Link to="/submit-need" className="btn btn-light">
                  Get Started {Icon.arrowRight}
                </Link>
                <Link to="/login" className="btn btn-outline-light">Login</Link>
                <Link to="/register" className="btn btn-outline-light">Register</Link>
              </>
            )}
          </div>
        </div>

        <div className="hero-glass-panel">
          <div className="hero-glass-title">
            {Icon.lock}
            Privacy &amp; Integrity First
          </div>
          <ul className="hero-glass-list">
            <li>Only verified partners can publish resource offers.</li>
            <li>Allocations never exceed remaining offer balances.</li>
            <li>Public views aggregate approximate areas without PII.</li>
            <li>Needs become fulfilled only after coordinator proof review.</li>
          </ul>
          <div className="hero-mini-stats">
            <div>
              <div className="hero-mini-stat-val">{summary?.totalOpenNeeds ?? '—'}</div>
              <div className="hero-mini-stat-label">Open Verified &amp; Pending Needs</div>
            </div>
            <div>
              <div className="hero-mini-stat-val">{summary?.totalFulfilledNeeds ?? '—'}</div>
              <div className="hero-mini-stat-label">Verified Fulfilled Needs</div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works">
        <div className="section-heading">
          <h2>How ReliefLink Works</h2>
          <p>End-to-end traceable coordination from community intake to verified delivery confirmation.</p>
        </div>
        <div className="steps-grid">
          {STEPS.map((s) => (
            <div key={s.num} className="step-card">
              <div className="step-top">
                <span className="step-pill">{s.num}</span>
                <span className="step-icon">{s.icon}</span>
              </div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="card card-flush">
        <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border)' }}>
          <div className="card-header" style={{ marginBottom: 12 }}>
            <div>
              <h2>Public Needs Summary (Aggregated &amp; Privacy-Safe)</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                Live totals grouped by approximate area, category, unit, and status — zero personal contact details exposed.
              </p>
            </div>
          </div>
          <form
            className="actions-cell"
            style={{ alignItems: 'flex-end' }}
            onSubmit={(e) => {
              e.preventDefault();
              load(area, category);
            }}
          >
            <div className="field" style={{ minWidth: 190 }}>
              <label htmlFor="sum-area">Filter by area</label>
              <input
                id="sum-area"
                placeholder="e.g., Zone A"
                value={area}
                onChange={(e) => setArea(e.target.value)}
              />
            </div>
            <div className="field" style={{ minWidth: 190 }}>
              <label htmlFor="sum-cat">Filter by category</label>
              <input
                id="sum-cat"
                placeholder="e.g., Drinking Water"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">Filter</button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setArea('');
                setCategory('');
                load('', '');
              }}
            >
              Reset
            </button>
          </form>
        </div>

        <ErrorAlert error={error} />
        {loading ? (
          <LoadingState label="Loading public needs summary…" />
        ) : !summary?.breakdown?.length ? (
          <EmptyState message="No public needs match the current filter." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Area</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Requests</th>
                  <th>Total Quantity</th>
                </tr>
              </thead>
              <tbody>
                {summary.breakdown.map((row, idx) => (
                  <tr key={`${row.area}-${row.category}-${row.status}-${idx}`}>
                    <td><strong>{row.area}</strong></td>
                    <td>{row.category}</td>
                    <td><StatusBadge status={row.status} /></td>
                    <td>{row.needCount}</td>
                    <td>{row.totalQuantity} {row.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
