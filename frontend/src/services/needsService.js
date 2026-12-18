import apiClient, { getStoredUser, isDemoMode } from './apiClient'
import { demoStore } from './demoStore'

export const needsService = {
  async getNeeds(filters = {}) {
    if (isDemoMode()) return demoStore.getNeeds(filters)
    const { data } = await apiClient.get('/needs', { params: filters })
    return Array.isArray(data) ? data : data.content || []
  },

  async createNeed(payload) {
    const writable = {
      category: payload.category,
      quantity: Number(payload.quantity),
      unit: payload.unit,
      urgency: payload.urgency,
      area: payload.area,
    }
    if (isDemoMode()) return demoStore.createNeed(getStoredUser()?.user_id, writable)
    const { data } = await apiClient.post('/needs', writable)
    return data
  },

  async verifyNeed(needId) {
    if (isDemoMode()) return demoStore.verifyNeed(needId, getStoredUser()?.user_id)
    const { data } = await apiClient.patch(`/needs/${needId}/verify`)
    return data
  },

  async cancelNeed(needId) {
    if (isDemoMode()) return demoStore.cancelNeed(needId, getStoredUser()?.user_id)
    const { data } = await apiClient.patch(`/needs/${needId}/cancel`)
    return data
  },
}
