import { Building2, GitCompareArrows, Package, PackageCheck, ShieldCheck } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import StatCard from '../../components/common/StatCard'
import StatusBadge from '../../components/common/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { partnerService } from '../../services/partnerService'
import { formatDateTime, formatNumber } from '../../utils/formatters'

/**
 * Partner Overview Dashboard (Welcome, verification status, totals, recent offers & allocations).
 */
function PartnerOverviewPage() {
  const { user } = useAuth()
  const { showApiError } = useToast()
  const [loading, setLoading] = useState(true)
  const [org, setOrg] = useState(null)
  const [offers, setOffers] = useState([])
  const [allocations, setAllocations] = useState([])

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const profile = await partnerService.getMyPartnerProfile()
        if (!active) return
        setOrg(profile.organization)
        if (profile.organization) {
          const [myOffers, myAllocs] = await Promise.all([
            partnerService.getMyOffers(profile.organization.partner_id),
            partnerService.getMyAllocations(),
          ])
          if (!active) return
          setOffers(myOffers)
          setAllocations(myAllocs)
        }
      } catch (err) {
        if (active) showApiError(err, 'Failed to load partner overview')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [showApiError])

  const metrics = useMemo(() => {
    const activeOffers = offers.filter((o) => o.status === 'ACTIVE')
    const totalOffered = offers.reduce((s, o) => s + (o.available_quantity || 0), 0)
    const totalAllocated = offers.reduce((s, o) => s + (o.allocated_quantity || 0), 0)
    const totalRemaining = offers.reduce(
      (s, o) => s + (o.remaining_quantity ?? o.available_quantity ?? 0),
      0,
    )
    return { activeOffers, totalOffered, totalAllocated, totalRemaining }
  }, [offers])

  if (loading) return <LoadingSpinner label="Loading partner dashboard..." />

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h1 className="h3 mb-1 fw-bold text-white">
            Welcome, {org?.organization_name || user?.full_name}
          </h1>
          <p className="text-muted small mb-0">
            Manage your organization verification, resource offers, and allocation balances.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/partner/organization" className="btn btn-outline-primary btn-sm">
            My Organization
          </Link>
          {org?.verification_status === 'VERIFIED' && (
            <Link to="/partner/offers" className="btn btn-primary btn-sm">
              + Publish Offer
            </Link>
          )}
        </div>
      </div>

      {!org ? (
        <div className="alert alert-info d-flex justify-content-between align-items-center gap-2 mb-0">
          <span>
            Complete your partner organization registration to apply for verification and publish
            resource offers.
          </span>
          <Link to="/partner/organization" className="btn btn-sm btn-primary">
            Register Organization
          </Link>
        </div>
      ) : (
        <div
          className={`alert ${
            org.verification_status === 'VERIFIED'
              ? 'alert-success'
              : org.verification_status === 'REJECTED'
                ? 'alert-danger'
                : 'alert-warning'
          } d-flex justify-content-between align-items-center gap-2 mb-0`}
        >
          <div className="d-flex align-items-center gap-2">
            <ShieldCheck size={18} />
            <span>
              Verification Status: <StatusBadge value={org.verification_status} /> • Application{' '}
              <code>{org.application_number}</code>
            </span>
          </div>
          <Link to="/partner/verification" className="btn btn-sm btn-outline-light">
            View Status Details
          </Link>
        </div>
      )}

      <div className="row g-3">
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Total Active Offers"
            value={formatNumber(metrics.activeOffers.length)}
            subtitle={`${offers.length} total offers`}
            icon={Package}
            variant="info"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Total Resources Offered"
            value={formatNumber(metrics.totalOffered)}
            icon={Building2}
            variant="primary"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Allocated Resources"
            value={formatNumber(metrics.totalAllocated)}
            icon={GitCompareArrows}
            variant="warning"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Remaining Available"
            value={formatNumber(metrics.totalRemaining)}
            icon={PackageCheck}
            variant="success"
          />
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-header py-3 d-flex justify-content-between align-items-center">
              <h2 className="h6 mb-0 fw-semibold">Recent Offers</h2>
              <Link to="/partner/offers" className="small rl-text-accent text-decoration-none">
                View All
              </Link>
            </div>
            <div className="card-body p-0">
              {offers.length === 0 ? (
                <EmptyState title="No offers published yet" />
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0 rl-table">
                    <thead className="table-light">
                      <tr>
                        <th>Category</th>
                        <th>Remaining</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {offers.slice(0, 5).map((o) => (
                        <tr key={o.offer_id}>
                          <td className="small">
                            <div className="fw-semibold">
                              #{o.offer_id} {o.category}
                            </div>
                            <div className="text-muted">{o.area}</div>
                          </td>
                          <td className="small">
                            {formatNumber(o.remaining_quantity ?? o.available_quantity)} /{' '}
                            {formatNumber(o.available_quantity)} {o.unit}
                          </td>
                          <td>
                            <StatusBadge value={o.status} />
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

        <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-header py-3 d-flex justify-content-between align-items-center">
              <h2 className="h6 mb-0 fw-semibold">Recent Allocations</h2>
              <Link to="/partner/allocations" className="small rl-text-accent text-decoration-none">
                View All
              </Link>
            </div>
            <div className="card-body p-0">
              {allocations.length === 0 ? (
                <EmptyState title="No allocations recorded yet" />
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0 rl-table">
                    <thead className="table-light">
                      <tr>
                        <th>Need</th>
                        <th>Allocated</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allocations.slice(0, 5).map((a) => (
                        <tr key={a.allocation_id}>
                          <td className="small">
                            <div className="fw-semibold">
                              Need #{a.need_id} ({a.need_category})
                            </div>
                            <div className="text-muted">{a.need_area}</div>
                          </td>
                          <td className="small">
                            {formatNumber(a.allocated_quantity)} {a.need_unit}
                          </td>
                          <td>
                            <StatusBadge value={a.status} />
                          </td>
                          <td className="small">{formatDateTime(a.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PartnerOverviewPage
