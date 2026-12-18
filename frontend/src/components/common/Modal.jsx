/**
 * Controlled Bootstrap 5 modal wrapper.
 */
function Modal({ open, title, onClose, children, footer, size = 'lg' }) {
  if (!open) return null

  return (
    <div
      className="modal d-block"
      tabIndex={-1}
      role="dialog"
      style={{ backgroundColor: 'rgba(5, 8, 13, 0.78)' }}
      onClick={onClose}
    >
      <div
        className={`modal-dialog modal-dialog-centered modal-${size}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content shadow-lg">
          <div className="modal-header">
            <h5 className="modal-title fw-semibold">{title}</h5>
            <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
          </div>
          <div className="modal-body">{children}</div>
          {footer && <div className="modal-footer">{footer}</div>}
        </div>
      </div>
    </div>
  )
}

export default Modal
