import { useCallback, useEffect, useState } from 'react';
import { reportsApi } from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import { EmptyState, ErrorAlert, LoadingState, StatCard } from '../../components/ui';

export function ReportsPage() {
  const toast = useToast();
  const [filters, setFilters] = useState({ fromDate: '', toDate: '', area: '', category: '' });
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(false);

  const load = useCallback(async (f = filters) => {
    setLoading(true);
    setError(null);
    try {
      const res = await reportsApi.fulfilment(f);
      setReport(res);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const exportCsv = async () => {
    setExporting(true);
    try {
      await reportsApi.exportCsv(filters);
      toast.success('CSV report downloaded.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExporting(false);
    }
  };

  const c = report?.eventCounts;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Fulfilment Report</h1>
          <p className="page-subtitle">
            Verified event metrics distinguishing submitted, approved, verified, and fulfilled records.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={exportCsv} disabled={exporting}>
          {exporting ? 'Exporting…' : 'Export CSV'}
        </button>
      </div>

      <form
        className="filters-bar"
        onSubmit={(e) => {
          e.preventDefault();
          load(filters);
        }}
      >
        <div className="field">
          <label>From Date</label>
          <input type="date" value={filters.fromDate} onChange={(e) => setFilters({ ...filters, fromDate: e.target.value })} />
        </div>
        <div className="field">
          <label>To Date</label>
          <input type="date" value={filters.toDate} onChange={(e) => setFilters({ ...filters, toDate: e.target.value })} />
        </div>
        <div className="field">
          <label>Area</label>
          <input value={filters.area} onChange={(e) => setFilters({ ...filters, area: e.target.value })} placeholder="Area" />
        </div>
        <div className="field">
          <label>Category</label>
          <input value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} placeholder="Category" />
        </div>
        <button type="submit" className="btn btn-primary">Apply</button>
      </form>

      <ErrorAlert error={error} />

      {loading ? (
        <LoadingState />
      ) : (
        <>
          {c && (
            <div className="grid-stats">
              <StatCard label="Submitted Public" value={c.submittedPublicNeeds} />
              <StatCard label="Approved Public" value={c.approvedPublicNeeds} accent="info" />
              <StatCard label="Total Aid Needs" value={c.totalAidNeeds} accent="primary" />
              <StatCard label="Verified Needs" value={c.verifiedAidNeeds} accent="info" />
              <StatCard label="Partially Fulfilled" value={c.partiallyFulfilledNeeds} accent="warning" />
              <StatCard label="Fulfilled Needs" value={c.fulfilledNeeds} accent="success" />
              <StatCard label="Verified Proofs" value={c.verifiedDeliveryProofs} accent="success" />
              <StatCard label="Verified Delivered Qty" value={c.totalVerifiedDeliveredQuantity} accent="success" />
            </div>
          )}

          {report?.methodologyNote && (
            <div className="alert alert-info" style={{ fontSize: '0.84rem' }}>
              <strong>Methodology:</strong> {report.methodologyNote}
            </div>
          )}

          <div className="card card-flush">
            {!report?.byAreaAndCategory?.length ? (
              <EmptyState message="No records match the selected filters." />
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Area</th>
                      <th>Category</th>
                      <th>Unit</th>
                      <th>Needs</th>
                      <th>Requested</th>
                      <th>Allocated</th>
                      <th>Verified Delivered</th>
                      <th>Fulfilled</th>
                      <th>Partial</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.byAreaAndCategory.map((m, i) => (
                      <tr key={`${m.area}-${m.category}-${m.unit}-${i}`}>
                        <td><strong>{m.area}</strong></td>
                        <td>{m.category}</td>
                        <td>{m.unit}</td>
                        <td>{m.needCount}</td>
                        <td>{m.requestedQuantity}</td>
                        <td>{m.allocatedQuantity}</td>
                        <td><strong>{m.verifiedDeliveredQuantity}</strong></td>
                        <td>{m.fulfilledCount}</td>
                        <td>{m.partiallyFulfilledCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
