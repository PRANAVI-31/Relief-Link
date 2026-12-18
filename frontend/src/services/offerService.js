import apiClient, { isDemoMode } from './apiClient'
import { demoStore } from './demoStore'

export const offerService = {
  async getOffers(filters = {}) {
    if (isDemoMode()) return demoStore.getOffers(filters)
    const { data } = await apiClient.get('/offers', { params: filters })
    return Array.isArray(data) ? data : data.content || []
  },
}
