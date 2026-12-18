import apiClient, { getStoredUser, isDemoMode } from './apiClient'
import { demoStore } from './demoStore'

export const coordinatorService = {
  async getMyProfile() {
    if (isDemoMode()) {
      return demoStore.getCoordinatorMe(getStoredUser()?.user_id)
    }
    const { data } = await apiClient.get('/coordinator/profile')
    return data
  },

  async updateProfile(payload) {
    const writable = {
      phone_number: payload.phone_number,
      organization_name: payload.organization_name,
      designation: payload.designation,
      registration_number: payload.registration_number,
      service_area: payload.service_area,
      document_reference: payload.document_reference,
    }
    if (isDemoMode()) {
      return demoStore.updateCoordinatorProfile(getStoredUser()?.user_id, writable)
    }
    const { data } = await apiClient.put('/coordinator/profile', writable)
    return data
  },

  async getPublicSubmissions() {
    if (isDemoMode()) {
      return demoStore.getPublicSubmissions()
    }
    const { data } = await apiClient.get('/public-submissions')
    return data
  },

  async reviewPublicSubmission(submissionId, payload) {
    if (isDemoMode()) {
      return demoStore.reviewPublicSubmission(
        submissionId,
        getStoredUser()?.user_id,
        payload,
      )
    }
    const { data } = await apiClient.patch(
      `/public-submissions/${submissionId}/review`,
      payload,
    )
    return data
  },

  async getNeeds(filters = {}) {
    if (isDemoMode()) {
      return demoStore.getNeeds(filters)
    }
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
    if (isDemoMode()) {
      return demoStore.createNeed(getStoredUser()?.user_id, writable)
    }
    const { data } = await apiClient.post('/needs', writable)
    return data
  },

  async verifyNeed(needId) {
    if (isDemoMode()) {
      return demoStore.verifyNeed(needId, getStoredUser()?.user_id)
    }
    const { data } = await apiClient.patch(`/needs/${needId}/verify`)
    return data
  },

  async cancelNeed(needId) {
    if (isDemoMode()) {
      return demoStore.cancelNeed(needId, getStoredUser()?.user_id)
    }
    const { data } = await apiClient.patch(`/needs/${needId}/cancel`)
    return data
  },

  async getOffers(filters = {}) {
    if (isDemoMode()) {
      return demoStore.getOffers(filters)
    }
    const { data } = await apiClient.get('/offers', { params: filters })
    return Array.isArray(data) ? data : data.content || []
  },

  async getAllocations() {
    if (isDemoMode()) {
      return demoStore.getAllocations()
    }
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

  async getAvailableVolunteers() {
    if (isDemoMode()) {
      return demoStore.getAvailableVolunteers()
    }
    const { data } = await apiClient.get('/volunteers/available')
    return data
  },

  async getDispatches(filters = {}) {
    if (isDemoMode()) {
      return demoStore.getDispatches(filters)
    }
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
    if (isDemoMode()) {
      return demoStore.createDispatch(getStoredUser()?.user_id, writable)
    }
    const { data } = await apiClient.post('/dispatches', writable)
    return data
  },

  async updateDispatchStatus(dispatchId, payload) {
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

  async reviewDeliveryProof(proofId, payload) {
    if (isDemoMode()) {
      return demoStore.reviewDeliveryProof(proofId, getStoredUser()?.user_id, payload)
    }
    const { data } = await apiClient.patch(`/delivery-proofs/${proofId}/review`, payload)
    return data
  },

  async getFulfilmentReport(filters = {}) {
    if (isDemoMode()) {
      return demoStore.getFulfilmentReport(filters)
    }
    const { data } = await apiClient.get('/reports/fulfilment', { params: filters })
    return data
  },

  async getAuditEvents() {
    if (isDemoMode()) {
      return demoStore.getAuditEvents()
    }
    const { data } = await apiClient.get('/audit-events')
    return Array.isArray(data) ? data : data.content || []
  },
}
