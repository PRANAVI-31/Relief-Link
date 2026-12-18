/**
 * Formatting, CSV export, and API error extraction helpers.
 */

export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(value ?? 0)
}

export function formatDate(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  })
}

export function formatDateTime(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatEnumLabel(value) {
  if (!value) return '—'
  return String(value).replace(/_/g, ' ')
}

/**
 * Extracts a clean, user-friendly error message and optional field errors
 * from Axios/Spring Boot REST responses (HTTP 400/401/403/404/409/422).
 */
export function extractApiError(error) {
  if (!error) {
    return { message: 'An unexpected error occurred.', status: null, fieldErrors: {} }
  }

  if (error.response) {
    const { status, data } = error.response
    const fieldErrors =
      data?.fieldErrors ||
      data?.errors ||
      (Array.isArray(data?.violations)
        ? data.violations.reduce((acc, v) => {
            if (v.field) acc[v.field] = v.message
            return acc
          }, {})
        : {})

    const defaultByStatus = {
      400: 'Validation failed. Please check the highlighted fields.',
      401: 'Session expired or unauthenticated. Please sign in.',
      403: 'You do not have permission to perform this action.',
      404: 'The requested record was not found.',
      409: 'Conflict detected (state changed or insufficient remaining quantity).',
      422: 'Operation violates a business rule.',
    }

    const message =
      data?.message || data?.error || defaultByStatus[status] || `Request failed (${status})`

    return { message, status, fieldErrors }
  }

  if (error.isDemoError) {
    return {
      message: error.message,
      status: error.status || 422,
      fieldErrors: error.fieldErrors || {},
    }
  }

  return {
    message:
      error.code === 'ERR_NETWORK'
        ? 'Cannot reach Spring Boot backend API. Start the backend server or switch to Demo Mode.'
        : error.message || 'Network error occurred.',
    status: null,
    fieldErrors: {},
  }
}

/**
 * Exports an array of flat objects as a downloadable CSV file.
 */
export function exportToCsv(filename, rows) {
  if (!rows || rows.length === 0) return
  const headers = Object.keys(rows[0])
  const escapeCell = (val) => {
    const str = val === null || val === undefined ? '' : String(val)
    return `"${str.replace(/"/g, '""')}"`
  }
  const csvLines = [
    headers.join(','),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
  ]
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
