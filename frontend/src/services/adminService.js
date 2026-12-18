import apiClient, { getStoredUser, isDemoMode } from './apiClient'
import { demoStore } from './demoStore'

export const adminService = {
  async getAllPartners() {
    if (isDemoMode()) {
      return demoStore.getAllPartners()
    }
    const { data } = await apiClient.get('/admin/partners')
    return Array.isArray(data) ? data : data.content || []
  },

  async reviewPartner(partnerId, payload) {
    if (isDemoMode()) {
      return demoStore.reviewPartner(partnerId, getStoredUser()?.user_id, payload)
    }
    const { data } = await apiClient.post(`/admin/partners/${partnerId}/review`, payload)
    return data
  },

  async getCoordinatorApplications() {
    if (isDemoMode()) {
      return demoStore.getCoordinatorApplications()
    }
    const { data } = await apiClient.get('/admin/coordinators')
    return Array.isArray(data) ? data : data.content || []
  },

  async reviewCoordinatorApplication(applicationId, payload) {
    if (isDemoMode()) {
      return demoStore.reviewCoordinatorApplication(
        applicationId,
        getStoredUser()?.user_id,
        payload,
      )
    }
    const { data } = await apiClient.post(
      `/admin/coordinators/${applicationId}/review`,
      payload,
    )
    return data
  },

  async getUsers() {
    if (isDemoMode()) {
      return demoStore.getUsers()
    }
    const { data } = await apiClient.get('/admin/users')
    return Array.isArray(data) ? data : data.content || []
  },

  async updateUserAccountStatus(userId, account_status) {
    if (isDemoMode()) {
      return demoStore.updateUserAccountStatus(
        userId,
        getStoredUser()?.user_id,
        account_status,
      )
    }
    const { data } = await apiClient.patch(`/admin/users/${userId}/status`, {
      account_status,
    })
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
