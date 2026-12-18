import { GitCompareArrows, PackageSearch } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DataTablePagination from '../../components/common/DataTablePagination'
import EmptyState from '../../components/common/EmptyState'
import FilterDropdown from '../../components/common/FilterDropdown'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import SearchBar from '../../components/common/SearchBar'
import StatusBadge from '../../components/common/StatusBadge'
import { COMMON_CATEGORIES, RESOURCE_OFFER_STATUSES } from '../../constants/enums'
import { usePagination } from '../../hooks/usePagination'
import { useToast } from '../../hooks/useToast'
import { offerService } from '../../services/offerService'
import { formatDate, formatNumber } from '../../utils/formatters'

/**
 * Searchable Resource Catalogue displaying verified partners' offers (`resource_offers`).
 */
function ResourceCataloguePage() {
  const { showApiError } = useToast()
  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [areaFilter, setAreaFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('ACTIVE')

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = await offerService.getOffers()
        if (active) setOffers(data)
      } catch (err) {
        if (active) showApiError(err, 'Failed to load resource catalogue')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [showApiError])

  const filtered = useMemo(() => {
    return offers.filter((o) => {
      if (o.partner_verification_status && o.partner_verification_status !== 'VERIFIED') {
        return false
      }
      if (categoryFilter && o.category !== categoryFilter) return false
      if (statusFilter && o.status !== statusFilter) return false
      if (
        areaFilter.trim() &&
        !o.area.toLowerCase().includes(areaFilter.trim().toLowerCase())
      ) {
        return false
      }
      if (
        search.trim() &&
        !`${o.offer_id} ${o.category} ${o.organization_name} ${o.area} ${o.description || ''}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      ) {
        return false
      }
      return true
    })
  }, [offers, categoryFilter, statusFilter, areaFilter, search])

  const pagination = usePagination(filtered, 8)

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="h3 mb-1 fw-bold d-flex align-items-center gap-2">
          <PackageSearch size={24} className="rl-text-accent" />
          <span>Verified Resource Catalogue</span>
        </h1>
        <p className="text-muted small mb-0">
          Browse available supplies and services published by verified partner organizations.
        </p>
      </div>

      <div className="card">
        <div className="card-body">
          <div className="row g-2 mb-3">
            <div className="col-md-4">
              <SearchBar
                value={search}
                onChange={(val) => {
                  setSearch(val)
                  pagination.setPage(1)
                }}
                placeholder="Search category, partner, area..."
              />
            </div>
            <div className="col-md-3">
              <FilterDropdown
                value={categoryFilter}
                onChange={(val) => {
                  setCategoryFilter(val)
                  pagination.setPage(1)
                }}
                options={COMMON_CATEGORIES}
                allLabel="All Categories"
              />
            </div>
            <div className="col-md-3">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Filter by area..."
                value={areaFilter}
                onChange={(e) => {
                  setAreaFilter(e.target.value)
                  pagination.setPage(1)
                }}
              />
            </div>
            <div className="col-md-2">
              <FilterDropdown
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(val)
                  pagination.setPage(1)
                }}
                options={RESOURCE_OFFER_STATUSES}
                allLabel="All Statuses"
              />
            </div>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading resource catalogue..." />
          ) : pagination.paginatedItems.length === 0 ? (
            <EmptyState title="No resource offers match your filters" />
          ) : (
            <>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 rl-table">
                  <thead className="table-light">
                    <tr>
                      <th>Offer</th>
                      <th>Partner Organization</th>
                      <th>Area</th>
                      <th>Available / Remaining</th>
                      <th>Availability Window</th>
                      <th>Status</th>
                      <th className="text-end">Allocate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagination.paginatedItems.map((o) => (
                      <tr key={o.offer_id}>
                        <td>
                          <div className="fw-semibold">
                            #{o.offer_id} — {o.category}
                          </div>
                          {o.description && (
                            <div className="small text-muted">{o.description}</div>
                          )}
                        </td>
                        <td className="small">{o.organization_name}</td>
                        <td className="small">{o.area}</td>
                        <td className="small">
                          <strong className="rl-text-accent">
                            {formatNumber(o.remaining_quantity ?? o.available_quantity)}
                          </strong>{' '}
                          / {formatNumber(o.available_quantity)} {o.unit}
                        </td>
                        <td className="small">
                          {formatDate(o.availability_start)} – {formatDate(o.availability_end)}
                        </td>
                        <td>
                          <StatusBadge value={o.status} />
                        </td>
                        <td className="text-end">
                          {o.status === 'ACTIVE' &&
                            (o.remaining_quantity ?? o.available_quantity) > 0 && (
                              <Link
                                to="/coordinator/allocations"
                                className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1"
                              >
                                <GitCompareArrows size={13} />
                                Allocate
                              </Link>
                            )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <DataTablePagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                totalItems={pagination.totalItems}
                onPageChange={pagination.setPage}
              />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default ResourceCataloguePage
