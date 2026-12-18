import { ChevronLeft, ChevronRight } from 'lucide-react'

/**
 * Pagination bar for tables and lists.
 */
function DataTablePagination({ page, totalPages, totalItems, onPageChange }) {
  if (totalItems === 0) return null

  return (
    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-3 border-top">
      <span className="text-muted small">
        Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({totalItems} records)
      </span>
      <div className="btn-group btn-group-sm" role="group" aria-label="Pagination">
        <button
          type="button"
          className="btn btn-outline-secondary d-flex align-items-center gap-1"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={14} />
          Prev
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary d-flex align-items-center gap-1"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}

export default DataTablePagination
