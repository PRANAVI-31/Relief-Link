import apiClient, { getStoredUser, isDemoMode } from './apiClient'
import { demoStore } from './demoStore'

export const volunteerService = {
  async getMyProfile() {
    if (isDemoMode()) {
      return demoStore.getVolunteerProfile(getStoredUser()?.user_id)
    }
    const { data } = await apiClient.get('/volunteers/me')
    return data
  },

  async updateMyProfile(payload) {
    const writable = {
      age: payload.age ? Number(payload.age) : null,
      address: payload.address || null,
      city: payload.city || null,
      state: payload.state || null,
      skills: payload.skills || null,
      availability: payload.availability || null,
      experience: payload.experience || null,
      emergency_contact: payload.emergency_contact || null,
      availability_status: payload.availability_status,
    }
    if (isDemoMode()) {
      return demoStore.updateVolunteerProfile(getStoredUser()?.user_id, writable)
    }
    const { data } = await apiClient.put('/volunteers/me', writable)
    return data
  },

  async getMyTasks() {
    if (isDemoMode()) {
      return demoStore.getDispatches({ volunteer_id: getStoredUser()?.user_id })
    }
    const { data } = await apiClient.get('/dispatches/mine')
    return Array.isArray(data) ? data : data.content || []
  },

  async updateTaskStatus(dispatchId, payload) {
    if (isDemoMode()) {
      return demoStore.updateDispatchStatus(
        dispatchId,
        getStoredUser()?.user_id,
        payload,
      )
    }
    const { data } = await apiClient.patch(`/dispatches/${dispatchId}/status`, payload)
    return data
  },

  async confirmDelivery(dispatchId, payload) {
    if (isDemoMode()) {
      return demoStore.confirmDeliveryProof(
        dispatchId,
        getStoredUser()?.user_id,
        payload,
      )
    }
    const { data } = await apiClient.post(
      `/dispatches/${dispatchId}/confirm-delivery`,
      payload,
    )
    return data
  },
}
