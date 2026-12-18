import apiClient, { isDemoMode } from './apiClient'
import { demoStore } from './demoStore'

export const publicService = {
  async getNeedsSummary() {
    if (isDemoMode()) {
      return demoStore.getPublicNeedsSummary()
    }
    const { data } = await apiClient.get('/public/needs/summary')
    return data
  },

  async submitPublicNeed(payload) {
    const writablePayload = {
      submitter_name: payload.submitter_name,
      contact_number: payload.contact_number,
      category: payload.category,
      quantity: Number(payload.quantity),
      unit: payload.unit,
      urgency: payload.urgency,
      area: payload.area,
      people_affected: payload.people_affected ? Number(payload.people_affected) : null,
      description: payload.description || null,
    }
    if (isDemoMode()) {
      return demoStore.submitPublicNeed(writablePayload)
    }
    const { data } = await apiClient.post('/public/submissions', writablePayload)
    return data
  },
}
