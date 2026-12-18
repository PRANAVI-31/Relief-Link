import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  GitCompareArrows,
  HeartHandshake,
  Lock,
  PackageCheck,
  Send,
  ShieldCheck,
  Truck,
  UserCheck,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import EmptyState from '../../components/common/EmptyState'
import StatCard from '../../components/common/StatCard'
import StatusBadge from '../../components/common/StatusBadge'
import { COMMON_CATEGORIES, COMMON_UNITS, URGENCY_LEVELS } from '../../constants/enums'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { publicService } from '../../services/publicService'
import { formatNumber } from '../../utils/formatters'

const INITIAL_FORM = {
  submitter_name: '',
  contact_number: '',
  category: COMMON_CATEGORIES[0],
  quantity: '',
  unit: COMMON_UNITS[0],
  urgency: 'MEDIUM',
  area: '',
  people_affected: '',
  description: '',
}

const WORKFLOW_STEPS = [
  { step: '1', title: 'Community Needs', desc: 'Public intake or coordinator entry', icon: ClipboardList },
  { step: '2', title: 'Coordinator Verification', desc: 'Duplicate & urgency screening', icon: ClipboardCheck },
  { step: '3', title: 'Partner Resource Offers', desc: 'Verified NGOs publish inventory', icon: Building2 },
  { step: '4', title: 'Resource Allocation', desc: 'Quantity-balanced reservations', icon: GitCompareArrows },
  { step: '5', title: 'Volunteer Assignment', desc: 'Planned pickup & field dispatch', icon: Truck },
  { step: '6', title: 'Delivery Confirmation', desc: 'Proof review & fulfilment', icon: CheckCircle2 },
]

/**
 * Dark-themed public landing page with hero, workflow, role cards, live/demo stats,
 * privacy-aware summary, and public need submission intake.
 */
function PublicHomePage() {
  const { demoMode } = useAuth()
  const { showSuccess, showApiError } = useToast()
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submittedId, setSubmittedId] = useState(null)
  const [form, setForm] = useState(INITIAL_FORM)
  const [fieldErrors, setFieldErrors] = useState({})
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = await publicService.getNeedsSummary()
        if (active) setSummary(data)
      } catch {
        if (active) setSummary(null)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [refreshKey])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.submitter_name.trim()) errs.submitter_name = 'Name is required.'
    if (!form.contact_number.trim()) errs.contact_number = 'Contact number is required.'
    if (!form.area.trim()) errs.area = 'Approximate ward/zone area is required.'
    if (!form.quantity || Number(form.quantity) <= 0) {
      errs.quantity = 'Quantity must be greater than 0.'
    }
    if (form.people_affected && Number(form.people_affected) <= 0) {
      errs.people_affected = 'People affected must be greater than 0.'
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs)
      return
    }

    setSubmitting(true)
    try {
      const created = await publicService.submitPublicNeed(form)
      setSubmittedId(created.submission_id || created.id || 'Recorded')
      setForm(INITIAL_FORM)
      showSuccess('Community need submission received for coordinator verification.')
      setRefreshKey((k) => k + 1)
    } catch (err) {
      const parsed = showApiError(err, 'Submission Failed')
      if (parsed.fieldErrors) setFieldErrors(parsed.fieldErrors)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="d-flex flex-column gap-5">
      {/* Hero Section */}
      <section className="rl-hero-gradient rounded-4 p-4 p-md-5 shadow-lg">
        <div className="row align-items-center g-4">
          <div className="col-lg-8">
            <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill bg-info bg-opacity-10 border border-info border-opacity-25 rl-text-accent small fw-semibold mb-3">
              <HeartHandshake size={16} />
              <span>Humanitarian Resource Coordination Platform</span>
            </div>
            <h1 className="display-6 fw-bold text-white mb-2">
              Relief<span className="rl-text-accent">Link</span>
            </h1>
            <p className="lead text-light mb-3">
              Coordinate verified needs, available supplies and field delivery.
            </p>
            <p className="text-muted mb-4">
              A role-based coordination workspace connecting verified NGO partners, field
              coordinators, and volunteers with full auditability, balance-safe allocations, and
              privacy-preserving public views.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <a href="#submit-need" className="btn btn-primary px-4 d-inline-flex align-items-center gap-2">
                <span>Get Started</span>
                <ArrowRight size={16} />
              </a>
              <Link to="/login" className="btn btn-outline-primary px-4">
                Login
              </Link>
              <Link to="/register" className="btn btn-outline-secondary px-4">
                Register
              </Link>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="rl-card p-4">
              <div className="d-flex align-items-center gap-2 fw-semibold rl-text-accent mb-2">
                <Lock size={16} />
                <span>Privacy & Integrity First</span>
              </div>
              <ul className="list-unstyled small text-muted mb-0 d-flex flex-column gap-2">
                <li>• Only verified partners can publish resource offers.</li>
                <li>• Allocations never exceed remaining offer balances.</li>
                <li>• Public views aggregate approximate areas without PII.</li>
                <li>• Needs become fulfilled only after coordinator proof review.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How ReliefLink Works */}
      <section id="how-it-works" className="d-flex flex-column gap-3">
        <div>
          <h2 className="h4 fw-bold text-white mb-1">How ReliefLink Works</h2>
          <p className="text-muted small mb-0">
            End-to-end traceable coordination from community intake to verified delivery confirmation.
          </p>
        </div>

        <div className="row g-3">
          {WORKFLOW_STEPS.map(({ step, title, desc, icon: Icon }) => (
            <div className="col-sm-6 col-lg-4 col-xl-2" key={step}>
              <div className="rl-card rl-card-hover p-3 h-100">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="badge text-bg-info">Step {step}</span>
                  <Icon size={18} className="rl-text-accent" />
                </div>
                <div className="fw-semibold small text-white">{title}</div>
                <div className="text-muted mt-1" style={{ fontSize: '0.78rem' }}>
                  {desc}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Three Role Cards */}
        <div className="row g-3 mt-1">
          <div className="col-md-4">
            <div className="rl-card rl-card-hover p-4 h-100">
              <div className="d-flex align-items-center gap-2 mb-2 text-info">
                <Building2 size={20} />
                <h3 className="h6 mb-0 fw-bold text-white">Partner Organizations</h3>
              </div>
              <p className="small text-muted mb-3">
                NGOs, trusts, and foundations submit registration credentials and supporting
                documents. Once verified, they publish available resource offers and track balances.
              </p>
              <Link to="/register" className="small rl-text-accent text-decoration-none fw-semibold">
                Register as Partner →
              </Link>
            </div>
          </div>

          <div className="col-md-4">
            <div className="rl-card rl-card-hover p-4 h-100">
              <div className="d-flex align-items-center gap-2 mb-2 text-success">
                <ClipboardCheck size={20} />
                <h3 className="h6 mb-0 fw-bold text-white">Field Coordinators</h3>
              </div>
              <p className="small text-muted mb-3">
                Review public intake submissions, verify community needs, match offers in the
                allocation workspace, assign volunteers, and verify delivery proofs.
              </p>
              <Link to="/register" className="small rl-text-accent text-decoration-none fw-semibold">
                Apply as Coordinator →
              </Link>
            </div>
          </div>

          <div className="col-md-4">
            <div className="rl-card rl-card-hover p-4 h-100">
              <div className="d-flex align-items-center gap-2 mb-2 text-warning">
                <UserCheck size={20} />
                <h3 className="h6 mb-0 fw-bold text-white">Field Volunteers</h3>
              </div>
              <p className="small text-muted mb-3">
                Manage availability status, accept or decline assigned dispatch tasks, log pickup
                and delivery timestamps, and submit delivery confirmation proof.
              </p>
              <Link to="/register" className="small rl-text-accent text-decoration-none fw-semibold">
                Join as Volunteer →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Statistics (API or clearly labeled Demo Data) */}
      <section className="d-flex flex-column gap-3">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <h2 className="h4 fw-bold text-white mb-1">Recorded Coordination Activity</h2>
            <p className="text-muted small mb-0">
              Metrics reflect actual recorded platform events only.
            </p>
          </div>
          <span className={`badge ${demoMode ? 'text-bg-warning' : 'text-bg-info'}`}>
            {demoMode ? 'Demo Seed Data' : 'Live Spring Boot API'}
          </span>
        </div>

        {summary && (
          <div className="row g-3">
            <div className="col-sm-6 col-lg-3">
              <StatCard
                label="Verified Open Needs"
                value={formatNumber(summary.totals?.verified_open_needs)}
                icon={ClipboardList}
                variant="info"
              />
            </div>
            <div className="col-sm-6 col-lg-3">
              <StatCard
                label="Fulfilled Needs"
                value={formatNumber(summary.totals?.fulfilled_needs)}
                icon={CheckCircle2}
                variant="success"
              />
            </div>
            <div className="col-sm-6 col-lg-3">
              <StatCard
                label="Active Resource Offers"
                value={formatNumber(summary.totals?.active_offers)}
                icon={PackageCheck}
                variant="primary"
              />
            </div>
            <div className="col-sm-6 col-lg-3">
              <StatCard
                label="Verified Partners"
                value={formatNumber(summary.totals?.verified_partners)}
                icon={ShieldCheck}
                variant="warning"
              />
            </div>
          </div>
        )}
      </section>

      {/* Aggregated Overview + Public Need Submission */}
      <section id="submit-need" className="row g-4">
        <div className="col-lg-7 d-flex flex-column gap-4">
          <div className="card">
            <div className="card-header py-3 d-flex justify-content-between align-items-center">
              <h2 className="h6 mb-0 fw-semibold">
                Aggregated Need & Allocation Overview (By Category)
              </h2>
              <span className="badge text-bg-dark border">Privacy-Safe View</span>
            </div>
            <div className="card-body">
              {loading ? (
                <div className="text-center py-5 text-muted small">Loading summary...</div>
              ) : summary?.by_category?.length > 0 ? (
                <div style={{ width: '100%', height: 280 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summary.by_category}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#233040" />
                      <XAxis dataKey="category" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                      <YAxis tick={{ fill: '#94a3b8' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#111720',
                          borderColor: '#233040',
                          color: '#f1f5f9',
                        }}
                      />
                      <Legend />
                      <Bar
                        dataKey="requested_quantity"
                        name="Requested Units"
                        fill="#06b6d4"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="allocated_quantity"
                        name="Allocated Units"
                        fill="#10b981"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState
                  title="Backend API not connected"
                  description="Start your Spring Boot API or click Demo Mode in the top navigation bar to preview live records."
                />
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header py-3">
              <h2 className="h6 mb-0 fw-semibold">
                Approximate Area Needs Summary (No Personal Data Exposed)
              </h2>
            </div>
            <div className="card-body p-0">
              {summary?.aggregated_needs?.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0 rl-table">
                    <thead className="table-light">
                      <tr>
                        <th>Approximate Area</th>
                        <th>Category</th>
                        <th>Urgency</th>
                        <th>Status</th>
                        <th className="text-end">Allocated / Needed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.aggregated_needs.map((row, idx) => (
                        <tr key={`${row.approximate_area}-${row.category}-${idx}`}>
                          <td className="fw-medium">{row.approximate_area}</td>
                          <td>{row.category}</td>
                          <td>
                            <StatusBadge value={row.urgency} />
                          </td>
                          <td>
                            <StatusBadge value={row.status} />
                          </td>
                          <td className="text-end">
                            {formatNumber(row.allocated_quantity)} /{' '}
                            {formatNumber(row.total_quantity)} {row.unit}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyState
                  title="No verified area needs available"
                  description="Verified community needs appear here once approved by a coordinator."
                />
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card">
            <div className="card-header py-3">
              <h2 className="h6 mb-0 fw-semibold">Submit a Community Aid Need</h2>
            </div>
            <div className="card-body">
              <div className="alert alert-info small d-flex gap-2 align-items-start">
                <AlertCircle size={18} className="flex-shrink-0 mt-1" />
                <div>
                  <strong>Privacy Guidance:</strong> Enter only an approximate ward, zone, or
                  shelter name in <em>Area</em>. Never include sensitive personal addresses.
                </div>
              </div>

              {submittedId && (
                <div className="alert alert-success small">
                  Submission <strong>#{submittedId}</strong> recorded with status{' '}
                  <strong>PENDING</strong>. A field coordinator will review it shortly.
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Your Name *</label>
                  <input
                    type="text"
                    name="submitter_name"
                    maxLength={100}
                    className={`form-control ${fieldErrors.submitter_name ? 'is-invalid' : ''}`}
                    value={form.submitter_name}
                    onChange={handleChange}
                    placeholder="Community contact name"
                  />
                  {fieldErrors.submitter_name && (
                    <div className="invalid-feedback">{fieldErrors.submitter_name}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Contact Number *</label>
                  <input
                    type="tel"
                    name="contact_number"
                    maxLength={15}
                    className={`form-control ${fieldErrors.contact_number ? 'is-invalid' : ''}`}
                    value={form.contact_number}
                    onChange={handleChange}
                    placeholder="For coordinator verification only"
                  />
                  {fieldErrors.contact_number && (
                    <div className="invalid-feedback">{fieldErrors.contact_number}</div>
                  )}
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-sm-7">
                    <label className="form-label small fw-semibold">Category *</label>
                    <select
                      name="category"
                      className="form-select"
                      value={form.category}
                      onChange={handleChange}
                    >
                      {COMMON_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-sm-5">
                    <label className="form-label small fw-semibold">Urgency *</label>
                    <select
                      name="urgency"
                      className="form-select"
                      value={form.urgency}
                      onChange={handleChange}
                    >
                      {URGENCY_LEVELS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-7">
                    <label className="form-label small fw-semibold">Quantity *</label>
                    <input
                      type="number"
                      min={1}
                      name="quantity"
                      className={`form-control ${fieldErrors.quantity ? 'is-invalid' : ''}`}
                      value={form.quantity}
                      onChange={handleChange}
                      placeholder="e.g. 50"
                    />
                    {fieldErrors.quantity && (
                      <div className="invalid-feedback">{fieldErrors.quantity}</div>
                    )}
                  </div>
                  <div className="col-5">
                    <label className="form-label small fw-semibold">Unit *</label>
                    <select
                      name="unit"
                      className="form-select"
                      value={form.unit}
                      onChange={handleChange}
                    >
                      {COMMON_UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-sm-7">
                    <label className="form-label small fw-semibold">Approximate Area *</label>
                    <input
                      type="text"
                      name="area"
                      maxLength={255}
                      className={`form-control ${fieldErrors.area ? 'is-invalid' : ''}`}
                      value={form.area}
                      onChange={handleChange}
                      placeholder="e.g. Ward 4 - East Zone"
                    />
                    {fieldErrors.area && (
                      <div className="invalid-feedback">{fieldErrors.area}</div>
                    )}
                  </div>
                  <div className="col-sm-5">
                    <label className="form-label small fw-semibold">People Affected</label>
                    <input
                      type="number"
                      min={1}
                      name="people_affected"
                      className={`form-control ${fieldErrors.people_affected ? 'is-invalid' : ''}`}
                      value={form.people_affected}
                      onChange={handleChange}
                      placeholder="Optional"
                    />
                    {fieldErrors.people_affected && (
                      <div className="invalid-feedback">{fieldErrors.people_affected}</div>
                    )}
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Notes / Context</label>
                  <textarea
                    name="description"
                    rows={3}
                    className="form-control"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Non-sensitive context on supply need or access timing"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                >
                  <Send size={16} />
                  <span>{submitting ? 'Submitting...' : 'Submit Community Need'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default PublicHomePage
