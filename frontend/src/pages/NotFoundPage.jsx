import { AlertCircle } from 'lucide-react'
import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <div className="text-center py-5">
      <AlertCircle size={40} className="text-secondary mb-3" />
      <h1 className="h4">Page not found</h1>
      <p className="text-muted">The requested ReliefLink route does not exist.</p>
      <Link className="btn btn-primary mt-2" to="/">
        Back to Portal
      </Link>
    </div>
  )
}

export default NotFoundPage
