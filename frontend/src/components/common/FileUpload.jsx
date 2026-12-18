import { Upload } from 'lucide-react'

/**
 * Reusable file selector extracting file metadata (`file_path`, `mime_type`, `file_size`)
 * for partner_documents or proof uploads.
 */
function FileUpload({ label = 'Select Supporting File', accept = '.pdf,.png,.jpg,.jpeg', onFileSelect }) {
  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    onFileSelect({
      file,
      file_name: file.name,
      file_path: `/uploads/partners/${file.name}`,
      mime_type: file.type || 'application/pdf',
      file_size: file.size || 102400,
    })
  }

  return (
    <div>
      <label className="form-label small fw-semibold d-flex align-items-center gap-1">
        <Upload size={13} />
        <span>{label}</span>
      </label>
      <input type="file" accept={accept} className="form-control form-control-sm" onChange={handleFileChange} />
    </div>
  )
}

export default FileUpload
