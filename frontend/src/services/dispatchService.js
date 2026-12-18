import apiClient, { getStoredUser, isDemoMode } from './apiClient'
import { demoStore } from './demoStore'

export const dispatchService = {
  async getDispatches(filters = {}) {
    if (isDemoMode()) return demoStore.getDispatches(filters)
    const { data } = await apiClient.get('/dispatches', { params: filters })
    return Array.isArray(data) ? data : data.content || []
  },

  async createDispatch(payload) {
    const writable = {
      allocation_id: Number(payload.allocation_id),
      volunteer_id: Number(payload.volunteer_id),
      assigned_quantity: Number(payload.assigned_quantity),
      planned_at: payload.planned_at || null,
      delivery_notes: payload.delivery_notes || null,
    }
    if (isDemoMode()) return demoStore.createDispatch(getStoredUser()?.user_id, writable)
    const { data } = await apiClient.post('/dispatches', writable)
    return data
  },

  async updateDispatchStatus(dispatchId, payload) {
    if (isDemoMode()) {
      return demoStore.updateDispatchStatus(dispatchId, getStoredUser()?.user_id, payload)
    }
    const { data } = await apiClient.patch(`/dispatches/${dispatchId}/status`, payload)
    return data
  },

  async reviewDeliveryProof(proofId, payload) {
    if (isDemoMode()) {
      return demoStore.reviewDeliveryProof(proofId, getStoredUser()?.user_id, payload)
    }
    const { data } = await apiClient.patch(`/delivery-proofs/${proofId}/review`, payload)
    return data
  },
}
