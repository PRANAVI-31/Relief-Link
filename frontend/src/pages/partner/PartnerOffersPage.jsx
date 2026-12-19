import { useCallback, useEffect, useState } from 'react';
import { offersApi, partnersApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  EmptyState,
  ErrorAlert,
  LoadingState,
  Modal,
  Pagination,
  StatusBadge,
  formatDate,
} from '../../components/ui';

const emptyOffer = {
  category: '',
  availableQuantity: '',
  unit: '',
  area: '',
  description: '',
  availabilityStart: '',
  availabilityEnd: '',
};

export function PartnerOffersPage() {
  const { hasRole } = useAuth();
  const isPartner = hasRole('PARTNER');
  const toast = useToast();

  const [myOrg, setMyOrg] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ status: '', category: '', area: '', page: 0 });

  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyOffer);
  const [saving, setSaving] = useState(false);
  const [modalErr, setModalErr] = useState(null);

  const load = useCallback(async (f = filters) => {
    setLoading(true);
    setError(null);
    try {
      const promises = [
        offersApi.list({ status: f.status, category: f.category, area: f.area, page: f.page, size: 15 }),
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

  const openCreate = () => {
    setForm(emptyOffer);
    setModalErr(null);
    setModal({ mode: 'create' });
  };

  const openEdit = (offer) => {
    setForm({
      category: offer.category || '',
      availableQuantity: String(offer.availableQuantity ?? ''),
      unit: offer.unit || '',
      area: offer.area || '',
      description: offer.description || '',
      availabilityStart: formatDate(offer.availabilityStart) === '—' ? '' : formatDate(offer.availabilityStart),
      availabilityEnd: formatDate(offer.availabilityEnd) === '—' ? '' : formatDate(offer.availabilityEnd),
    });
    setModalErr(null);
    setModal({ mode: 'edit', offer });
  };

  const saveOffer = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalErr(null);
    try {
      const payload = {
        category: form.category.trim(),
        availableQuantity: Number(form.availableQuantity),
        unit: form.unit.trim(),
        area: form.area.trim(),
        description: form.description.trim() || null,
        availabilityStart: form.availabilityStart || null,
        availabilityEnd: form.availabilityEnd || null,
      };
      if (modal.mode === 'create') {
        await offersApi.create(payload);
        toast.success('Resource offer published.');
      } else {
        await offersApi.update(modal.offer.offerId, payload);
        toast.success(`Offer #${modal.offer.offerId} updated.`);
      }
      setModal(null);
      load(filters);
    } catch (err) {
      setModalErr(err);
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (offer) => {
    const next = offer.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await offersApi.updateStatus(offer.offerId, next);
      toast.success(`Offer #${offer.offerId} set to ${next}.`);
      load(filters);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const canPublish = isPartner && myOrg?.verificationStatus === 'VERIFIED';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{isPartner ? 'My Resource Offers' : 'Resource Offers'}</h1>
          <p className="page-subtitle">
            {isPartner
              ? 'Publish and manage aid supplies offered by your verified organization.'
              : 'Browse available partner supplies with live remaining balance.'}
          </p>
        </div>
        {isPartner && (
          <button type="button" className="btn btn-primary" disabled={!canPublish} onClick={openCreate}>
            + Publish Offer
          </button>
        )}
      </div>

      {isPartner && !canPublish && !loading && (
        <div className="alert alert-warning">
          Only <strong>VERIFIED</strong> partner organizations can publish resource offers.
          {myOrg ? ` Current status: ${myOrg.verificationStatus}.` : ' Please register your organization first.'}
        </div>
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
        <div className="field">
          <label>Status</label>
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="EXPIRED">EXPIRED</option>
          </select>
        </div>
        <div className="field">
          <label>Category</label>
          <input value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} />
        </div>
        <div className="field">
          <label>Area</label>
          <input value={filters.area} onChange={(e) => setFilters({ ...filters, area: e.target.value })} />
        </div>
        <button type="submit" className="btn btn-primary">Apply</button>
      </form>

      <ErrorAlert error={error} />

      <div className="card card-flush">
        {loading ? (
          <LoadingState />
        ) : !data?.content?.length ? (
          <EmptyState message="No resource offers found." />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    {!isPartner && <th>Partner</th>}
                    <th>Category</th>
                    <th>Area</th>
                    <th>Balance (Rem / Alloc / Total)</th>
                    <th>Window</th>
                    <th>Status</th>
                    {(isPartner) && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {data.content.map((o) => (
                    <tr key={o.offerId}>
                      <td>#{o.offerId}</td>
                      {!isPartner && <td><strong>{o.partnerName}</strong></td>}
                      <td>
                        <strong>{o.category}</strong>
                        {o.description && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{o.description}</div>
                        )}
                      </td>
                      <td>{o.area}</td>
                      <td>
                        <strong>{o.remainingBalance}</strong> / {o.allocatedQuantity} / {o.availableQuantity} {o.unit}
                      </td>
                      <td style={{ fontSize: '0.78rem' }}>
                        {formatDate(o.availabilityStart)} → {formatDate(o.availabilityEnd)}
                      </td>
                      <td><StatusBadge status={o.status} /></td>
                      {(isPartner) && (
                        <td>
                          <div className="actions-cell">
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(o)}>
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => toggleStatus(o)}
                            >
                              {o.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination data={data} onPageChange={(page) => setFilters((f) => ({ ...f, page }))} />
          </>
        )}
      </div>

      {modal && (
        <Modal
          title={modal.mode === 'create' ? 'Publish Resource Offer' : `Edit Offer #${modal.offer.offerId}`}
          onClose={() => setModal(null)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" form="offer-form" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save Offer'}
              </button>
            </>
          }
        >
          <ErrorAlert error={modalErr} />
          <form id="offer-form" onSubmit={saveOffer} className="form-grid">
            <div className="field">
              <label>Category *</label>
              <input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g., Drinking Water" />
            </div>
            <div className="field">
              <label>Area *</label>
              <input required value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
            </div>
            <div className="field">
              <label>Available Quantity *</label>
              <input type="number" min="1" required value={form.availableQuantity} onChange={(e) => setForm({ ...form, availableQuantity: e.target.value })} />
            </div>
            <div className="field">
              <label>Unit *</label>
              <input required value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="e.g., cans" />
            </div>
            <div className="field">
              <label>Availability Start</label>
              <input type="date" value={form.availabilityStart} onChange={(e) => setForm({ ...form, availabilityStart: e.target.value })} />
            </div>
            <div className="field">
              <label>Availability End</label>
              <input type="date" value={form.availabilityEnd} onChange={(e) => setForm({ ...form, availabilityEnd: e.target.value })} />
            </div>
            <div className="field span-2">
              <label>Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
