function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 text-muted gap-2">
      <div className="spinner-border text-info" role="status" aria-hidden="true" />
      <span className="small">{label}</span>
    </div>
  )
}

export default LoadingSpinner
