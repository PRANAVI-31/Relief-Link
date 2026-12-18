import apiClient, { getStoredUser, isDemoMode } from './apiClient'
import { demoStore } from './demoStore'

export const partnerService = {
  async getMyPartnerProfile() {
    if (isDemoMode()) {
      return demoStore.getMyPartnerProfile(getStoredUser()?.user_id)
    }
    const { data } = await apiClient.get('/partners/me')
    return data
  },

  async registerOrUpdatePartner(payload) {
    const writable = {
      organization_name: payload.organization_name,
      organization_type: payload.organization_type,
      organization_description: payload.organization_description || null,
      contact_person_name: payload.contact_person_name,
      contact_email: payload.contact_email,
      contact_phone: payload.contact_phone,
      website_url: payload.website_url || null,
      registration_type: payload.registration_type || null,
      registration_number: payload.registration_number || null,
      registration_authority: payload.registration_authority || null,
      registration_date: payload.registration_date || null,
      registration_expiry_date: payload.registration_expiry_date || null,
      service_area: payload.service_area,
      address_line: payload.address_line,
      city: payload.city,
      state: payload.state,
      pincode: payload.pincode,
    }
    if (isDemoMode()) {
      return demoStore.registerOrUpdatePartner(getStoredUser()?.user_id, writable)
    }
    const { data } = await apiClient.post('/partners', writable)
    return data
  },

  async addDocument(partnerId, payload) {
    const writable = {
      document_type: payload.document_type,
      document_name: payload.document_name,
      document_number: payload.document_number || null,
      issuing_authority: payload.issuing_authority || null,
      file_path: payload.file_path,
      mime_type: payload.mime_type || 'application/pdf',
      file_size: Number(payload.file_size) || 102400,
    }
    if (isDemoMode()) {
      return demoStore.addPartnerDocument(getStoredUser()?.user_id, partnerId, writable)
    }
    const { data } = await apiClient.post(`/partners/${partnerId}/documents`, writable)
    return data
  },

  async getMyOffers(partnerId) {
    if (isDemoMode()) {
      return demoStore.getOffers({ partner_id: partnerId })
    }
    const { data } = await apiClient.get('/offers/mine')
    return Array.isArray(data) ? data : data.content || []
  },

  async createOffer(payload) {
    const writable = {
      category: payload.category,
      available_quantity: Number(payload.available_quantity),
      description: payload.description || null,
      unit: payload.unit,
      area: payload.area,
      availability_start: payload.availability_start || null,
      availability_end: payload.availability_end || null,
    }
    if (isDemoMode()) {
      return demoStore.createOffer(getStoredUser()?.user_id, writable)
    }
    const { data } = await apiClient.post('/offers', writable)
    return data
  },

  async updateOffer(offerId, payload) {
    const writable = {
      category: payload.category,
      available_quantity: Number(payload.available_quantity),
      description: payload.description || null,
      unit: payload.unit,
      area: payload.area,
      availability_start: payload.availability_start || null,
      availability_end: payload.availability_end || null,
    }
    if (isDemoMode()) {
      return demoStore.updateOffer(getStoredUser()?.user_id, offerId, writable)
    }
    const { data } = await apiClient.put(`/offers/${offerId}`, writable)
    return data
  },

  async updateOfferStatus(offerId, status) {
    if (isDemoMode()) {
      return demoStore.updateOfferStatus(getStoredUser()?.user_id, offerId, status)
    }
    const { data } = await apiClient.patch(`/offers/${offerId}/status`, { status })
    return data
  },

  async getMyAllocations() {
    if (isDemoMode()) {
      return demoStore.getPartnerAllocations(getStoredUser()?.user_id)
    }
    const { data } = await apiClient.get('/partners/me/allocations')
    return Array.isArray(data) ? data : data.content || []
  },
}
