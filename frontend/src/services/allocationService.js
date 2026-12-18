import apiClient, { getStoredUser, isDemoMode } from './apiClient'
import { demoStore } from './demoStore'

export const allocationService = {
  async getAllocations() {
    if (isDemoMode()) return demoStore.getAllocations()
    const { data } = await apiClient.get('/allocations')
    return Array.isArray(data) ? data : data.content || []
  },

  async createAllocation(needId, payload) {
    const writable = {
      offer_id: Number(payload.offer_id),
      allocated_quantity: Number(payload.allocated_quantity),
    }
    if (isDemoMode()) {
      return demoStore.createAllocation(needId, getStoredUser()?.user_id, writable)
    }
    const { data } = await apiClient.post(`/needs/${needId}/allocations`, writable)
    return data
  },

  async updateAllocationStatus(allocationId, status) {
    if (isDemoMode()) {
      return demoStore.updateAllocationStatus(
        allocationId,
        getStoredUser()?.user_id,
        status,
      )
    }
    const { data } = await apiClient.patch(`/allocations/${allocationId}/status`, { status })
    return data
  },
}
