function FormSelect({ label, options = [], error, className = '', ...props }) {
  return (
    <div className={className}>
      {label && <label className="form-label small fw-semibold">{label}</label>}
      <select className={`form-select ${error ? 'is-invalid' : ''}`} {...props}>
        {options.map((opt) => {
          const value = typeof opt === 'string' ? opt : opt.value
          const text = typeof opt === 'string' ? opt : opt.label
          return (
            <option key={value} value={value}>
              {text}
            </option>
          )
        })}
      </select>
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  )
}

export default FormSelect
