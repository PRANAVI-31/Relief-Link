function FormInput({ label, error, className = '', ...props }) {
  return (
    <div className={className}>
      {label && <label className="form-label small fw-semibold">{label}</label>}
      <input className={`form-control ${error ? 'is-invalid' : ''}`} {...props} />
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  )
}

export default FormInput
