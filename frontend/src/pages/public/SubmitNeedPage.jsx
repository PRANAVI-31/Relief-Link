import { useState } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../../api/endpoints';
import { ErrorAlert, SafetyBanner } from '../../components/ui';

const initialForm = {
  submitterName: '',
  contactNumber: '',
  category: '',
  quantity: '',
  unit: '',
  urgency: 'MEDIUM',
  area: '',
  peopleAffected: '',
  description: '',
};

export function SubmitNeedPage() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [receipt, setReceipt] = useState(null);

  const set = (k) => (e) => setForm((prev) => ({ ...prev, [k]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        submitterName: form.submitterName.trim(),
        contactNumber: form.contactNumber.trim(),
        category: form.category.trim(),
        quantity: Number(form.quantity),
        unit: form.unit.trim(),
        urgency: form.urgency,
        area: form.area.trim(),
        peopleAffected: form.peopleAffected ? Number(form.peopleAffected) : null,
        description: form.description.trim() || null,
      };
      const res = await publicApi.submitNeed(payload);
      setReceipt(res);
      setForm(initialForm);
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div style={{ maxWidth: 640, margin: '20px auto' }}>
        <div className="card">
          <div className="alert alert-success">
            <strong>Request Submitted!</strong> Your submission ID is <strong>#{receipt.id}</strong> (Status: {receipt.status}).
          </div>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
            {receipt.message}. A coordinator will verify your request before it is published for allocation.
          </p>
          <SafetyBanner card />
          <div className="header-actions">
            <button type="button" className="btn btn-primary" onClick={() => setReceipt(null)}>
              Submit Another Request
            </button>
            <Link to="/" className="btn btn-secondary">Back to Public Summary</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 740, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1>Submit a Community Aid Request</h1>
          <p className="page-subtitle">
            Personal contact details are visible only to authorized coordinators for verification — never on public views.
          </p>
        </div>
      </div>
      <SafetyBanner card />
      <div className="card">
        <ErrorAlert error={error} />
        <form onSubmit={onSubmit} className="form-grid">
          <div className="field">
            <label htmlFor="sub-name">Your Full Name *</label>
            <input id="sub-name" required value={form.submitterName} onChange={set('submitterName')} />
          </div>
          <div className="field">
            <label htmlFor="sub-phone">Contact Phone (7–15 digits) *</label>
            <input id="sub-phone" required placeholder="9876543210" value={form.contactNumber} onChange={set('contactNumber')} />
          </div>
          <div className="field">
            <label htmlFor="sub-cat">Aid Category *</label>
            <input id="sub-cat" required placeholder="e.g., Drinking Water, Food Kits, Blankets" value={form.category} onChange={set('category')} />
          </div>
          <div className="field">
            <label htmlFor="sub-urg">Urgency Level *</label>
            <select id="sub-urg" value={form.urgency} onChange={set('urgency')}>
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="CRITICAL">CRITICAL</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="sub-qty">Quantity Needed *</label>
            <input id="sub-qty" type="number" min="1" required value={form.quantity} onChange={set('quantity')} />
          </div>
          <div className="field">
            <label htmlFor="sub-unit">Unit *</label>
            <input id="sub-unit" required placeholder="e.g., cans, packs, blankets" value={form.unit} onChange={set('unit')} />
          </div>
          <div className="field">
            <label htmlFor="sub-area">Approximate Area / Zone *</label>
            <input id="sub-area" required placeholder="e.g., Zone B - East Ward" value={form.area} onChange={set('area')} />
            <span className="field-hint">Avoid exact street addresses if privacy-sensitive.</span>
          </div>
          <div className="field">
            <label htmlFor="sub-people">Estimated People Affected</label>
            <input id="sub-people" type="number" min="1" value={form.peopleAffected} onChange={set('peopleAffected')} />
          </div>
          <div className="field span-2">
            <label htmlFor="sub-desc">Additional Details</label>
            <textarea
              id="sub-desc"
              placeholder="Share context to help coordinators prioritize and verify."
              value={form.description}
              onChange={set('description')}
            />
          </div>
          <div className="span-2 header-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Submit Aid Request'}
            </button>
            <Link to="/" className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
