import apiClient, { isDemoMode } from './apiClient'
import { demoStore } from './demoStore'

export const reportService = {
  async getFulfilmentReport(filters = {}) {
    if (isDemoMode()) return demoStore.getFulfilmentReport(filters)
    const { data } = await apiClient.get('/reports/fulfilment', { params: filters })
    return data
  },

  async getAuditEvents() {
    if (isDemoMode()) return demoStore.getAuditEvents()
    const { data } = await apiClient.get('/audit-events')
    return Array.isArray(data) ? data : data.content || []
  },
}
