import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { needsApi, offersApi, partnersApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  EmptyState,
  ErrorAlert,
  LoadingState,
  Modal,
  Pagination,
  StatusBadge,
  UrgencyBadge,
  formatDateTime,
} from '../components/ui';

const emptyRequestForm = {
  category: '',
  quantity: '',
  unit: '',
  urgency: 'HIGH',
  area: '',
  publishImmediately: true,
};

export function RequestsPage() {
  const { hasRole } = useAuth();
  const isCoordinator = hasRole('COORDINATOR');
  const isPartner = hasRole('PARTNER');
  const toast = useToast();

  const [myOrg, setMyOrg] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: isPartner ? 'VERIFIED' : 'VERIFIED',
    urgency: '',
    category: '',
    area: '',
    page: 0,
  });

  // Coordinator: Create Resource Request modal
  const [createOpen, setCreateOpen] = useState(false);
  const [reqForm, setReqForm] = useState(emptyRequestForm);
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState(null);

  // Partner: Provide Resources modal (creates a matching Resource Offer)
  const [fulfillNeed, setFulfillNeed] = useState(null);
  const [offerForm, setOfferForm] = useState({
    availableQuantity: '',
    description: '',
    availabilityStart: '',
    availabilityEnd: '',
  });
  const [offering, setOffering] = useState(false);
  const [offerErr, setOfferErr] = useState(null);

  const load = useCallback(async (f = filters) => {
    setLoading(true);
    setError(null);
    try {
      const promises = [
        needsApi.list({
          status: isPartner ? 'VERIFIED' : f.status,
          urgency: f.urgency,
          category: f.category,
          area: f.area,
          page: f.page,
          size: 15,
        }),
      ];
      if (isPartner) {
        promises.push(partnersApi.me().catch(() => null));
      }
      const [res, org] = await Promise.all(promises);
      setData(res);
      if (isPartner) setMyOrg(org);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [filters, isPartner]);

  useEffect(() => {
    load(filters);
  }, [filters.page]); // eslint-disable-line react-hooks/exhaustive-deps

  const submitCoordinatorRequest = async (e) => {
    e.preventDefault();
    setCreating(true);
    setCreateErr(null);
    try {
      const created = await needsApi.create({
        category: reqForm.category.trim(),
        quantity: Number(reqForm.quantity),
        unit: reqForm.unit.trim(),
        urgency: reqForm.urgency,
        area: reqForm.area.trim(),
      });
      if (reqForm.publishImmediately) {
        await needsApi.verify(created.needId);
        toast.success(`Resource request #${created.needId} published to verified partners.`);
      } else {
        toast.success(`Draft request #${created.needId} created (PENDING).`);
      }
      setCreateOpen(false);
      setReqForm(emptyRequestForm);
      load(filters);
    } catch (err) {
      setCreateErr(err);
    } finally {
      setCreating(false);
    }
  };

  const publishToPartners = async (needId) => {
    try {
      await needsApi.verify(needId);
      toast.success(`Request #${needId} published to verified partners.`);
      load(filters);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const openFulfillModal = (need) => {
    const today = new Date().toISOString().slice(0, 10);
    setFulfillNeed(need);
    setOfferErr(null);
    setOfferForm({
      availableQuantity: String(need.remainingQuantity > 0 ? need.remainingQuantity : need.quantity),
      description: `Offered in response to Coordinator Request #${need.needId} (${need.area})`,
      availabilityStart: today,
      availabilityEnd: '',
    });
  };

  const submitPartnerOffer = async (e) => {
    e.preventDefault();
    setOffering(true);
    setOfferErr(null);
    try {
      const offeredQty = Number(offerForm.availableQuantity);
      await offersApi.create({
        requestNeedId: fulfillNeed.needId,
        category: fulfillNeed.category,
        unit: fulfillNeed.unit,
        area: fulfillNeed.area,
        availableQuantity: offeredQty,
        description: offerForm.description.trim() || null,
        availabilityStart: offerForm.availabilityStart || null,
        availabilityEnd: offerForm.availabilityEnd || null,
      });
      // Immediately mark this request as OFFERED in UI state, then refresh from server.
      const submittedNeedId = fulfillNeed.needId;
      setData((prev) =>
        prev
          ? {
              ...prev,
              content: prev.content.map((item) =>
                item.needId === submittedNeedId
                  ? {
                      ...item,
                      myOfferSubmitted: true,
                      myOfferQuantity: offeredQty,
                      partnerOfferCount: (item.partnerOfferCount || 0) + 1,
                      partnerOfferedQuantity: (item.partnerOfferedQuantity || 0) + offeredQty,
                    }
                  : item
              ),
            }
          : prev
      );
      toast.success(
        `Offer published for Request #${submittedNeedId}! Status updated to OFFERED.`
      );
      setFulfillNeed(null);
      load(filters);
    } catch (err) {
      setOfferErr(err);
    } finally {
      setOffering(false);
    }
  };

  const canPartnerOffer = isPartner && myOrg?.verificationStatus === 'VERIFIED';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{isCoordinator ? 'Resource Requests to Partners' : 'Coordinator Resource Requests'}</h1>
          <p className="page-subtitle">
            {isCoordinator
              ? 'Request needed supplies from verified partners. Only coordinators can post requests here.'
              : 'Verified resource requests issued by ReliefLink coordinators. Provide supplies if your organization has them available.'}
          </p>
        </div>
        {isCoordinator && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setReqForm(emptyRequestForm);
              setCreateErr(null);
              setCreateOpen(true);
            }}
          >
            + Request Resources
          </button>
        )}
      </div>

      {isPartner && (
        <>
          <div className="alert alert-info" style={{ fontSize: '0.84rem' }}>
            Every request below is issued and verified strictly by authorized <strong>ReliefLink Coordinators</strong> — never directly by unverified public submissions.
          </div>
          {!canPartnerOffer && !loading && (
            <div className="alert alert-warning" style={{ fontSize: '0.84rem' }}>
              Your organization must be <strong>VERIFIED</strong> by an administrator before you can provide resources.{' '}
              <Link to="/partner/organization"><strong>Check verification status →</strong></Link>
            </div>
          )}
        </>
      )}

      <form
        className="filters-bar"
        onSubmit={(e) => {
          e.preventDefault();
          const next = { ...filters, page: 0 };
          setFilters(next);
          load(next);
        }}
      >
        {isCoordinator && (
          <div className="field">
            <label>Status</label>
            <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="VERIFIED">Published to Partners (VERIFIED)</option>
              <option value="PENDING">Drafts (PENDING)</option>
              <option value="OPEN">All Open (PENDING + VERIFIED)</option>
              <option value="FULFILLED">FULFILLED</option>
              <option value="">All</option>
            </select>
          </div>
        )}
        <div className="field">
          <label>Urgency</label>
          <select value={filters.urgency} onChange={(e) => setFilters({ ...filters, urgency: e.target.value })}>
            <option value="">All</option>
            <option value="CRITICAL">CRITICAL</option>
            <option value="HIGH">HIGH</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="LOW">LOW</option>
          </select>
        </div>
        <div className="field">
          <label>Category</label>
          <input value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} placeholder="e.g., Drinking Water" />
        </div>
        <div className="field">
          <label>Area</label>
          <input value={filters.area} onChange={(e) => setFilters({ ...filters, area: e.target.value })} placeholder="e.g., Zone A" />
        </div>
        <button type="submit" className="btn btn-primary">Apply</button>
      </form>

      <ErrorAlert error={error} />

      <div className="card card-flush">
        {loading ? (
          <LoadingState label="Loading resource requests…" />
        ) : !data?.content?.length ? (
          <EmptyState
            message={
              isPartner
                ? 'No verified coordinator requests need resources right now.'
                : 'No resource requests match the current filter.'
            }
          />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Req #</th>
                    <th>Resource Needed</th>
                    <th>Area</th>
                    {isPartner && <th>Requested By</th>}
                    <th>Still Needed / Total</th>
                    <th>Urgency</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.content.map((n) => (
                    <tr key={n.needId}>
                      <td>#{n.needId}</td>
                      <td>
                        <strong>{n.category}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Unit: {n.unit}</div>
                      </td>
                      <td>{n.area}</td>
                      {isPartner && (
                        <td>
                          <strong>{n.verifiedByName || n.createdByName || 'Coordinator'}</strong>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Verified Coordinator</div>
                        </td>
                      )}
                      <td>
                        <strong>{n.remainingQuantity}</strong> / {n.quantity} {n.unit}
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          Allocated: {n.allocatedQuantity} · Delivered: {n.deliveredQuantity}
                        </div>
                        {n.partnerOfferCount > 0 && (
                          <div style={{ fontSize: '0.74rem', color: 'var(--primary)', fontWeight: 600, marginTop: 2 }}>
                            {n.partnerOfferCount} partner offer{n.partnerOfferCount > 1 ? 's' : ''} ({n.partnerOfferedQuantity} {n.unit})
                          </div>
                        )}
                      </td>
                      <td><UrgencyBadge urgency={n.urgency} /></td>
                      <td>
                        {isPartner && n.remainingQuantity === 0 ? (
                          <span className="badge badge-success">Fully Allocated</span>
                        ) : isPartner && n.myOfferSubmitted ? (
                          <div>
                            <span className="badge badge-info">Offered</span>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                              You offered {n.myOfferQuantity} {n.unit}
                            </div>
                          </div>
                        ) : isCoordinator && n.status === 'VERIFIED' && n.remainingQuantity > 0 && n.partnerOfferCount > 0 ? (
                          <div>
                            <span className="badge badge-primary">Offers Received</span>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                              Ready to allocate
                            </div>
                          </div>
                        ) : (
                          <StatusBadge status={n.status} />
                        )}
                      </td>
                      <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{formatDateTime(n.createdAt)}</td>
                      <td>
                        <div className="actions-cell">
                          {isPartner && (
                            n.remainingQuantity === 0 ? (
                              <span className="badge badge-success">Completed</span>
                            ) : n.myOfferSubmitted ? (
                              <>
                                <button type="button" className="btn btn-secondary btn-sm" disabled>
                                  Offer Submitted ✓
                                </button>
                                <Link to="/partner/offers" className="btn btn-ghost btn-sm">
                                  My Offers
                                </Link>
                              </>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                disabled={!canPartnerOffer}
                                onClick={() => openFulfillModal(n)}
                              >
                                Provide Resources
                              </button>
                            )
                          )}
                          {isCoordinator && n.status === 'PENDING' && (
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() => publishToPartners(n.needId)}
                            >
                              Publish to Partners
                            </button>
                          )}
                          {isCoordinator && n.status === 'VERIFIED' && (
                            <Link to="/needs" className="btn btn-secondary btn-sm">
                              Manage / Allocate
                            </Link>
                          )}
                        </div>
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

      {/* Coordinator: Create & Broadcast Request Modal */}
      {createOpen && (
        <Modal
          title="Request Resources from Partners"
          onClose={() => setCreateOpen(false)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setCreateOpen(false)}>Cancel</button>
              <button type="submit" form="coord-request-form" className="btn btn-primary" disabled={creating}>
                {creating ? 'Submitting…' : reqForm.publishImmediately ? 'Publish Request' : 'Save Draft'}
              </button>
            </>
          }
        >
          <ErrorAlert error={createErr} />
          <form id="coord-request-form" onSubmit={submitCoordinatorRequest} className="form-grid">
            <div className="field">
              <label>Resource Category *</label>
              <input
                required
                placeholder="e.g., Drinking Water, Medical Kits"
                value={reqForm.category}
                onChange={(e) => setReqForm({ ...reqForm, category: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Urgency *</label>
              <select value={reqForm.urgency} onChange={(e) => setReqForm({ ...reqForm, urgency: e.target.value })}>
                <option value="CRITICAL">CRITICAL</option>
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>
            </div>
            <div className="field">
              <label>Quantity Needed *</label>
              <input
                type="number"
                min="1"
                required
                value={reqForm.quantity}
                onChange={(e) => setReqForm({ ...reqForm, quantity: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Unit *</label>
              <input
                required
                placeholder="e.g., cans, packs, boxes"
                value={reqForm.unit}
                onChange={(e) => setReqForm({ ...reqForm, unit: e.target.value })}
              />
            </div>
            <div className="field span-2">
              <label>Required Area / Zone *</label>
              <input
                required
                placeholder="e.g., Zone B - North Shelter"
                value={reqForm.area}
                onChange={(e) => setReqForm({ ...reqForm, area: e.target.value })}
              />
            </div>
            <div className="field span-2">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500 }}>
                <input
                  type="checkbox"
                  style={{ width: 'auto' }}
                  checked={reqForm.publishImmediately}
                  onChange={(e) => setReqForm({ ...reqForm, publishImmediately: e.target.checked })}
                />
                Publish immediately to verified partners (marks request VERIFIED)
              </label>
            </div>
          </form>
        </Modal>
      )}

      {/* Partner: Provide Resources (Pre-filled Offer) Modal */}
      {fulfillNeed && (
        <Modal
          title={`Provide Resources for Request #${fulfillNeed.needId}`}
          onClose={() => setFulfillNeed(null)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setFulfillNeed(null)}>Cancel</button>
              <button type="submit" form="partner-fulfill-form" className="btn btn-primary" disabled={offering}>
                {offering ? 'Publishing Offer…' : 'Publish Offer'}
              </button>
            </>
          }
        >
          <div className="alert alert-info" style={{ fontSize: '0.84rem' }}>
            Matching Request: <strong>{fulfillNeed.category}</strong> ({fulfillNeed.unit}) for{' '}
            <strong>{fulfillNeed.area}</strong> — still needed:{' '}
            <strong>{fulfillNeed.remainingQuantity} {fulfillNeed.unit}</strong>.
          </div>
          <ErrorAlert error={offerErr} />
          <form id="partner-fulfill-form" onSubmit={submitPartnerOffer} className="form-grid">
            <div className="field">
              <label>Category (Matched)</label>
              <input disabled value={fulfillNeed.category} />
            </div>
            <div className="field">
              <label>Area (Matched)</label>
              <input disabled value={fulfillNeed.area} />
            </div>
            <div className="field">
              <label>Quantity You Can Provide ({fulfillNeed.unit}) *</label>
              <input
                type="number"
                min="1"
                required
                value={offerForm.availableQuantity}
                onChange={(e) => setOfferForm({ ...offerForm, availableQuantity: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Unit (Matched)</label>
              <input disabled value={fulfillNeed.unit} />
            </div>
            <div className="field">
              <label>Available From</label>
              <input
                type="date"
                value={offerForm.availabilityStart}
                onChange={(e) => setOfferForm({ ...offerForm, availabilityStart: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Available Until</label>
              <input
                type="date"
                value={offerForm.availabilityEnd}
                onChange={(e) => setOfferForm({ ...offerForm, availabilityEnd: e.target.value })}
              />
            </div>
            <div className="field span-2">
              <label>Supply / Pickup Notes</label>
              <textarea
                value={offerForm.description}
                onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })}
                placeholder="Packaging details, warehouse pickup notes, etc."
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
