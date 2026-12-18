import { Building2, FilePlus2, Save, ShieldCheck } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import FileUpload from '../../components/common/FileUpload'
import StatusBadge from '../../components/common/StatusBadge'
import {
  PARTNER_DOCUMENT_TYPES,
  PARTNER_ORGANIZATION_TYPES,
} from '../../constants/enums'
import { useToast } from '../../hooks/useToast'
import { partnerService } from '../../services/partnerService'
import { formatDateTime, formatEnumLabel } from '../../utils/formatters'

const INITIAL_ORG = {
  organization_name: '',
  organization_type: 'NGO',
  organization_description: '',
  contact_person_name: '',
  contact_email: '',
  contact_phone: '',
  website_url: '',
  registration_type: '',
  registration_number: '',
  registration_authority: '',
  registration_date: '',
  registration_expiry_date: '',
  service_area: '',
  address_line: '',
  city: '',
  state: '',
  pincode: '',
}

const INITIAL_DOC = {
  document_type: PARTNER_DOCUMENT_TYPES[0],
  document_name: '',
  document_number: '',
  issuing_authority: '',
  file_path: '',
  mime_type: 'application/pdf',
  file_size: 102400,
}

/**
 * Partner Organization registration, verification status, review history, and documents.
 */
function PartnerDashboardPage() {
  const { showSuccess, showApiError } = useToast()
  const [org, setOrg] = useState(null)
  const [documents, setDocuments] = useState([])
  const [reviews, setReviews] = useState([])
  const [form, setForm] = useState(INITIAL_ORG)
  const [docForm, setDocForm] = useState(INITIAL_DOC)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const reloadPartner = useCallback(() => {
    setLoading(true)
    setRefreshKey((k) => k + 1)
  }, [])

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = await partnerService.getMyPartnerProfile()
        if (!active) return
        setOrg(data.organization)
        setDocuments(data.documents || [])
        setReviews(data.reviews || [])
        if (data.organization) {
          const o = data.organization
          setForm({
            organization_name: o.organization_name || '',
            organization_type: o.organization_type || 'NGO',
            organization_description: o.organization_description || '',
            contact_person_name: o.contact_person_name || '',
            contact_email: o.contact_email || '',
            contact_phone: o.contact_phone || '',
            website_url: o.website_url || '',
            registration_type: o.registration_type || '',
            registration_number: o.registration_number || '',
            registration_authority: o.registration_authority || '',
            registration_date: o.registration_date || '',
            registration_expiry_date: o.registration_expiry_date || '',
            service_area: o.service_area || '',
            address_line: o.address_line || '',
            city: o.city || '',
            state: o.state || '',
            pincode: o.pincode || '',
          })
        }
      } catch (err) {
        if (active) showApiError(err, 'Failed to load partner profile')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [refreshKey, showApiError])

  const handleSaveOrg = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await partnerService.registerOrUpdatePartner(form)
      showSuccess('Partner organization profile saved.')
      reloadPartner()
    } catch (err) {
      showApiError(err, 'Failed to save partner organization')
    } finally {
      setSaving(false)
    }
  }

  const handleAddDoc = async (e) => {
    e.preventDefault()
    if (!org) return
    try {
      await partnerService.addDocument(org.partner_id, docForm)
      showSuccess('Supporting document recorded.')
      setDocForm(INITIAL_DOC)
      reloadPartner()
    } catch (err) {
      showApiError(err, 'Failed to upload document metadata')
    }
  }

  if (loading) {
    return <div className="text-center py-5 text-muted">Loading partner dashboard...</div>
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h1 className="h3 mb-1 fw-bold">Partner Organization & Verification</h1>
          <p className="text-muted small mb-0">
            Manage registration details, verification status, and supporting documents.
          </p>
        </div>
        {org?.verification_status === 'VERIFIED' && (
          <Link to="/partner/offers" className="btn btn-primary btn-sm">
            Manage Resource Offers
          </Link>
        )}
      </div>

      {org ? (
        <div
          className={`alert ${
            org.verification_status === 'VERIFIED'
              ? 'alert-success'
              : org.verification_status === 'REJECTED'
                ? 'alert-danger'
                : 'alert-warning'
          } d-flex flex-wrap justify-content-between align-items-center gap-2 mb-0`}
        >
          <div className="d-flex align-items-center gap-2">
            <ShieldCheck size={20} />
            <div>
              <strong>Application {org.application_number}:</strong> Status is{' '}
              <StatusBadge value={org.verification_status} />.{' '}
              {org.verification_status !== 'VERIFIED' &&
                'Only VERIFIED partners can publish resource offers.'}
            </div>
          </div>
          {org.reviewed_at && (
            <span className="small">Reviewed: {formatDateTime(org.reviewed_at)}</span>
          )}
        </div>
      ) : (
        <div className="alert alert-info mb-0 small">
          Submit your organization details below to apply for ReliefLink partner verification.
        </div>
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3 d-flex align-items-center gap-2">
          <Building2 size={18} className="text-primary" />
          <h2 className="h6 mb-0 fw-semibold">Organization Profile</h2>
        </div>
        <div className="card-body">
          <form onSubmit={handleSaveOrg}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Organization Name *</label>
                <input
                  type="text"
                  required
                  maxLength={150}
                  className="form-control"
                  value={form.organization_name}
                  onChange={(e) => setForm((p) => ({ ...p, organization_name: e.target.value }))}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Organization Type *</label>
                <select
                  className="form-select"
                  value={form.organization_type}
                  onChange={(e) => setForm((p) => ({ ...p, organization_type: e.target.value }))}
                >
                  {PARTNER_ORGANIZATION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Service Area *</label>
                <input
                  type="text"
                  required
                  maxLength={255}
                  className="form-control"
                  value={form.service_area}
                  onChange={(e) => setForm((p) => ({ ...p, service_area: e.target.value }))}
                />
              </div>

              <div className="col-12">
                <label className="form-label small fw-semibold">Description</label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={form.organization_description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, organization_description: e.target.value }))
                  }
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small fw-semibold">Contact Person *</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  className="form-control"
                  value={form.contact_person_name}
                  onChange={(e) => setForm((p) => ({ ...p, contact_person_name: e.target.value }))}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Contact Email *</label>
                <input
                  type="email"
                  required
                  maxLength={150}
                  className="form-control"
                  value={form.contact_email}
                  onChange={(e) => setForm((p) => ({ ...p, contact_email: e.target.value }))}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Contact Phone *</label>
                <input
                  type="tel"
                  required
                  maxLength={15}
                  className="form-control"
                  value={form.contact_phone}
                  onChange={(e) => setForm((p) => ({ ...p, contact_phone: e.target.value }))}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small fw-semibold">Registration Type</label>
                <input
                  type="text"
                  maxLength={100}
                  className="form-control"
                  value={form.registration_type}
                  onChange={(e) => setForm((p) => ({ ...p, registration_type: e.target.value }))}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Registration Number</label>
                <input
                  type="text"
                  maxLength={100}
                  className="form-control"
                  value={form.registration_number}
                  onChange={(e) => setForm((p) => ({ ...p, registration_number: e.target.value }))}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Issuing Authority</label>
                <input
                  type="text"
                  maxLength={150}
                  className="form-control"
                  value={form.registration_authority}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, registration_authority: e.target.value }))
                  }
                />
              </div>

              <div className="col-md-3">
                <label className="form-label small fw-semibold">Registration Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={form.registration_date}
                  onChange={(e) => setForm((p) => ({ ...p, registration_date: e.target.value }))}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Expiry Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={form.registration_expiry_date}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, registration_expiry_date: e.target.value }))
                  }
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Website URL</label>
                <input
                  type="url"
                  maxLength={255}
                  className="form-control"
                  value={form.website_url}
                  onChange={(e) => setForm((p) => ({ ...p, website_url: e.target.value }))}
                />
              </div>

              <div className="col-md-5">
                <label className="form-label small fw-semibold">Address Line *</label>
                <input
                  type="text"
                  required
                  maxLength={255}
                  className="form-control"
                  value={form.address_line}
                  onChange={(e) => setForm((p) => ({ ...p, address_line: e.target.value }))}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">City *</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  className="form-control"
                  value={form.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                />
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-semibold">State *</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  className="form-control"
                  value={form.state}
                  onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                />
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-semibold">Pincode *</label>
                <input
                  type="text"
                  required
                  maxLength={10}
                  className="form-control"
                  value={form.pincode}
                  onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))}
                />
              </div>
            </div>

            <div className="d-flex justify-content-end mt-3">
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary btn-sm d-flex align-items-center gap-1"
              >
                <Save size={15} />
                <span>{saving ? 'Saving...' : org ? 'Update Organization' : 'Submit Registration'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {org && (
        <div className="row g-4">
          <div className="col-lg-7">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-header bg-white py-3 d-flex align-items-center gap-2">
                <FilePlus2 size={17} className="text-primary" />
                <h2 className="h6 mb-0 fw-semibold">Supporting Documents</h2>
              </div>
              <div className="card-body">
                <form onSubmit={handleAddDoc} className="row g-2 mb-3 pb-3 border-bottom">
                  <div className="col-md-6">
                    <select
                      className="form-select form-select-sm"
                      value={docForm.document_type}
                      onChange={(e) =>
                        setDocForm((p) => ({ ...p, document_type: e.target.value }))
                      }
                    >
                      {PARTNER_DOCUMENT_TYPES.map((dt) => (
                        <option key={dt} value={dt}>
                          {formatEnumLabel(dt)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <input
                      type="text"
                      required
                      maxLength={150}
                      className="form-control form-control-sm"
                      placeholder="Document Name *"
                      value={docForm.document_name}
                      onChange={(e) =>
                        setDocForm((p) => ({ ...p, document_name: e.target.value }))
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <input
                      type="text"
                      maxLength={100}
                      className="form-control form-control-sm"
                      placeholder="Doc Number"
                      value={docForm.document_number}
                      onChange={(e) =>
                        setDocForm((p) => ({ ...p, document_number: e.target.value }))
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <input
                      type="text"
                      maxLength={150}
                      className="form-control form-control-sm"
                      placeholder="Issuing Authority"
                      value={docForm.issuing_authority}
                      onChange={(e) =>
                        setDocForm((p) => ({ ...p, issuing_authority: e.target.value }))
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <input
                      type="text"
                      required
                      maxLength={500}
                      className="form-control form-control-sm"
                      placeholder="File path or storage reference *"
                      value={docForm.file_path}
                      onChange={(e) => setDocForm((p) => ({ ...p, file_path: e.target.value }))}
                    />
                  </div>
                  <div className="col-md-8">
                    <FileUpload
                      label="Attach File (auto-fills path, MIME type & size)"
                      onFileSelect={(info) =>
                        setDocForm((p) => ({
                          ...p,
                          document_name: p.document_name || info.file_name,
                          file_path: info.file_path,
                          mime_type: info.mime_type,
                          file_size: info.file_size,
                        }))
                      }
                    />
                  </div>
                  <div className="col-md-4 d-flex align-items-end">
                    <button type="submit" className="btn btn-outline-primary btn-sm w-100">
                      Add Document
                    </button>
                  </div>
                </form>

                {documents.length === 0 ? (
                  <EmptyState title="No supporting documents attached" />
                ) : (
                  <ul className="list-group list-group-flush small">
                    {documents.map((d) => (
                      <li
                        key={d.document_id}
                        className="list-group-item px-0 d-flex justify-content-between align-items-center"
                      >
                        <div>
                          <div className="fw-semibold">{d.document_name}</div>
                          <div className="text-muted">
                            {formatEnumLabel(d.document_type)} • {d.file_path}
                          </div>
                        </div>
                        <span className="text-muted">{formatDateTime(d.uploaded_at)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-header bg-white py-3">
                <h2 className="h6 mb-0 fw-semibold">
                  Verification Review History
                </h2>
              </div>
              <div className="card-body">
                {reviews.length === 0 ? (
                  <EmptyState title="No admin reviews yet" />
                ) : (
                  <div className="d-flex flex-column gap-3 small">
                    {reviews.map((r) => (
                      <div key={r.review_id} className="border rounded-3 p-3 bg-light">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <StatusBadge value={r.new_status} />
                          <span className="text-muted">{formatDateTime(r.reviewed_at)}</span>
                        </div>
                        <div className="fw-semibold">Action: {r.review_action}</div>
                        <div className="text-muted">{r.review_remarks || 'No remarks'}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PartnerDashboardPage
