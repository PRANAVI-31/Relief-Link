import { apiRequest, buildQuery, downloadBlob } from './client';

export const publicApi = {
  health: () => apiRequest('/api/health', { auth: false }),
  info: () => apiRequest('/api/public/info', { auth: false }),
  summary: (params) => apiRequest(`/api/public/needs/summary${buildQuery(params)}`, { auth: false }),
  submitNeed: (body) => apiRequest('/api/public/need-submissions', { method: 'POST', body, auth: false }),
};

export const authApi = {
  login: (body) => apiRequest('/api/auth/login', { method: 'POST', body, auth: false }),
  register: (body) => apiRequest('/api/auth/register', { method: 'POST', body, auth: false }),
  registerWithDetails: (formData) =>
    apiRequest('/api/auth/register/submit', { method: 'POST', body: formData, isFormData: true, auth: false }),
  me: () => apiRequest('/api/auth/me'),
};

export const dashboardApi = {
  me: () => apiRequest('/api/dashboard/me'),
  situation: () => apiRequest('/api/dashboard/situation'),
};

export const usersApi = {
  list: (params) => apiRequest(`/api/users${buildQuery(params)}`),
  get: (id) => apiRequest(`/api/users/${id}`),
  updateStatus: (id, accountStatus) =>
    apiRequest(`/api/users/${id}/status`, { method: 'PATCH', body: { accountStatus } }),
};

export const coordinatorsApi = {
  getProfile: () => apiRequest('/api/coordinators/profile/me'),
  saveProfile: (body) => apiRequest('/api/coordinators/profile/me', { method: 'PUT', body }),
  submitApplication: () => apiRequest('/api/coordinators/applications', { method: 'POST' }),
  myApplication: () => apiRequest('/api/coordinators/applications/me'),
  listApplications: (params) => apiRequest(`/api/coordinators/applications${buildQuery(params)}`),
  reviewApplication: (id, body) =>
    apiRequest(`/api/coordinators/applications/${id}/review`, { method: 'POST', body }),
  assignRegion: (id, serviceArea) =>
    apiRequest(`/api/coordinators/applications/${id}/region`, { method: 'PATCH', body: { serviceArea } }),
  downloadApplicationDocument: (id, filename) =>
    downloadBlob(`/api/coordinators/applications/${id}/document/download`, filename || `coordinator-doc-${id}`),
};

export const volunteersApi = {
  getProfile: () => apiRequest('/api/volunteers/me'),
  saveProfile: (body) => apiRequest('/api/volunteers/me', { method: 'PUT', body }),
  setAvailability: (availabilityStatus) =>
    apiRequest('/api/volunteers/me/availability', { method: 'PATCH', body: { availabilityStatus } }),
  list: (params) => apiRequest(`/api/volunteers${buildQuery(params)}`),
  activity: (userId) => apiRequest(`/api/volunteers/${userId}/activity`),
  myApplication: () => apiRequest('/api/volunteers/applications/me'),
  listApplications: (params) => apiRequest(`/api/volunteers/applications${buildQuery(params)}`),
  reviewApplication: (id, body) =>
    apiRequest(`/api/volunteers/applications/${id}/review`, { method: 'POST', body }),
  downloadApplicationDocument: (id, filename) =>
    downloadBlob(`/api/volunteers/applications/${id}/document/download`, filename || `volunteer-doc-${id}`),
  downloadDocument: (userId, filename) =>
    downloadBlob(`/api/volunteers/${userId}/document/download`, filename || `volunteer-doc-${userId}`),
};

export const partnersApi = {
  register: (body) => apiRequest('/api/partners', { method: 'POST', body }),
  me: () => apiRequest('/api/partners/me'),
  list: (params) => apiRequest(`/api/partners${buildQuery(params)}`),
  get: (id) => apiRequest(`/api/partners/${id}`),
  update: (id, body) => apiRequest(`/api/partners/${id}`, { method: 'PUT', body }),
  review: (id, body) => apiRequest(`/api/partners/${id}/review`, { method: 'POST', body }),
  reviews: (id) => apiRequest(`/api/partners/${id}/reviews`),
  documents: (id) => apiRequest(`/api/partners/${id}/documents`),
  uploadDocument: (id, formData) =>
    apiRequest(`/api/partners/${id}/documents/upload`, { method: 'POST', body: formData, isFormData: true }),
  downloadDocument: (partnerId, documentId, filename) =>
    downloadBlob(`/api/partners/${partnerId}/documents/${documentId}/download`, filename || 'document'),
};

export const submissionsApi = {
  list: (params) => apiRequest(`/api/public/need-submissions${buildQuery(params)}`),
  get: (id) => apiRequest(`/api/public/need-submissions/${id}`),
  review: (id, body) =>
    apiRequest(`/api/public/need-submissions/${id}/review`, { method: 'POST', body }),
};

export const needsApi = {
  list: (params) => apiRequest(`/api/needs${buildQuery(params)}`),
  get: (id) => apiRequest(`/api/needs/${id}`),
  create: (body) => apiRequest('/api/needs', { method: 'POST', body }),
  update: (id, body) => apiRequest(`/api/needs/${id}`, { method: 'PUT', body }),
  verify: (id) => apiRequest(`/api/needs/${id}/verify`, { method: 'POST' }),
  cancel: (id) => apiRequest(`/api/needs/${id}/cancel`, { method: 'PATCH' }),
  allocations: (id) => apiRequest(`/api/needs/${id}/allocations`),
  allocate: (id, body) => apiRequest(`/api/needs/${id}/allocations`, { method: 'POST', body }),
};

export const offersApi = {
  list: (params) => apiRequest(`/api/offers${buildQuery(params)}`),
  get: (id) => apiRequest(`/api/offers/${id}`),
  create: (body) => apiRequest('/api/offers', { method: 'POST', body }),
  update: (id, body) => apiRequest(`/api/offers/${id}`, { method: 'PUT', body }),
  updateStatus: (id, status) =>
    apiRequest(`/api/offers/${id}/status`, { method: 'PATCH', body: { status } }),
};

export const allocationsApi = {
  list: (params) => apiRequest(`/api/allocations${buildQuery(params)}`),
  get: (id) => apiRequest(`/api/allocations/${id}`),
  create: (body) => apiRequest('/api/allocations', { method: 'POST', body }),
  updateStatus: (id, status) =>
    apiRequest(`/api/allocations/${id}/status`, { method: 'PATCH', body: { status } }),
};

export const dispatchesApi = {
  list: (params) => apiRequest(`/api/dispatches${buildQuery(params)}`),
  get: (id) => apiRequest(`/api/dispatches/${id}`),
  create: (body) => apiRequest('/api/dispatches', { method: 'POST', body }),
  updateStatus: (id, body) => apiRequest(`/api/dispatches/${id}/status`, { method: 'PATCH', body }),
  confirmDelivery: (id, body) =>
    apiRequest(`/api/dispatches/${id}/confirm-delivery`, { method: 'POST', body }),
};

export const proofsApi = {
  list: (params) => apiRequest(`/api/delivery-proofs${buildQuery(params)}`),
  get: (id) => apiRequest(`/api/delivery-proofs/${id}`),
  review: (id, body) => apiRequest(`/api/delivery-proofs/${id}/review`, { method: 'POST', body }),
};

export const auditApi = {
  list: (params) => apiRequest(`/api/audit-events${buildQuery(params)}`),
  get: (id) => apiRequest(`/api/audit-events/${id}`),
};

export const reportsApi = {
  fulfilment: (params) => apiRequest(`/api/reports/fulfilment${buildQuery(params)}`),
  exportCsv: (params) =>
    downloadBlob(`/api/reports/fulfilment/export${buildQuery(params)}`, 'relieflink-fulfilment-report.csv'),
};
