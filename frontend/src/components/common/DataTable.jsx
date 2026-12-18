import EmptyState from './EmptyState'

/**
 * Reusable responsive Bootstrap 5 data table.
 */
function DataTable({ columns, rows, keyField, emptyTitle = 'No records found' }) {
  if (!rows || rows.length === 0) {
    return <EmptyState title={emptyTitle} />
  }

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle mb-0 rl-table">
        <thead className="table-light">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className={col.headerClassName || ''}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={keyField ? row[keyField] : idx}>
              {columns.map((col) => (
                <td key={col.key} className={col.cellClassName || ''}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default DataTable
