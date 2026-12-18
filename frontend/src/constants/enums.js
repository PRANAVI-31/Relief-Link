/**
 * Exact SQL enum definitions matching the relief_link MySQL schema.
 */

export const USER_ROLES = ['ADMIN', 'PARTNER', 'COORDINATOR', 'VOLUNTEER']

export const ACCOUNT_STATUSES = ['ACTIVE', 'INACTIVE', 'BLOCKED']

export const COORDINATOR_VERIFICATION_STATUSES = ['PENDING', 'APPROVED', 'REJECTED']

export const PARTNER_ORGANIZATION_TYPES = ['NGO', 'TRUST', 'FOUNDATION', 'OTHER']

export const PARTNER_VERIFICATION_STATUSES = [
  'PENDING',
  'VERIFIED',
  'REJECTED',
  'NEEDS_CORRECTION',
]

export const PARTNER_DOCUMENT_TYPES = [
  'NGO_REGISTRATION_CERTIFICATE',
  'TRUST_DEED',
  'SOCIETY_REGISTRATION_CERTIFICATE',
  'SECTION_8_COMPANY_CERTIFICATE',
  'TAX_EXEMPTION_CERTIFICATE',
  'AUTHORIZATION_LETTER',
  'OTHER_SUPPORTING_DOCUMENT',
]

export const PARTNER_REVIEW_ACTIONS = ['APPROVE', 'REJECT', 'REQUEST_CORRECTION']

export const VOLUNTEER_AVAILABILITY_STATUSES = ['AVAILABLE', 'UNAVAILABLE']

export const URGENCY_LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']

export const PUBLIC_SUBMISSION_STATUSES = [
  'PENDING',
  'APPROVED',
  'REJECTED',
  'NEEDS_CLARIFICATION',
  'DUPLICATE',
]

export const AID_NEED_STATUSES = ['PENDING', 'VERIFIED', 'FULFILLED', 'CANCELLED']

export const RESOURCE_OFFER_STATUSES = ['ACTIVE', 'INACTIVE', 'EXPIRED']

export const ALLOCATION_STATUSES = [
  'pending',
  'approved',
  'allocated',
  'completed',
  'cancelled',
]

export const DISPATCH_TASK_STATUSES = [
  'pending',
  'accepted',
  'declined',
  'picked_up',
  'delivered',
  'cancelled',
]

export const DELIVERY_PROOF_STATUSES = ['pending', 'verified', 'rejected']

export const COMMON_CATEGORIES = [
  'Drinking Water',
  'Dry Rations & Food Kits',
  'Medical & First Aid',
  'Emergency Shelter & Tarps',
  'Hygiene & Sanitation',
  'Blankets & Clothing',
  'Power & Lighting',
]

export const COMMON_UNITS = ['kits', 'liters', 'kg', 'boxes', 'packs', 'units']

export const STATUS_BADGE_MAP = {
  // Urgency
  LOW: 'secondary',
  MEDIUM: 'info',
  HIGH: 'warning',
  CRITICAL: 'danger',
  // Verification & Account
  ACTIVE: 'success',
  INACTIVE: 'secondary',
  BLOCKED: 'danger',
  AVAILABLE: 'success',
  UNAVAILABLE: 'secondary',
  PENDING: 'warning',
  APPROVED: 'success',
  VERIFIED: 'success',
  REJECTED: 'danger',
  NEEDS_CORRECTION: 'warning',
  NEEDS_CLARIFICATION: 'warning',
  DUPLICATE: 'secondary',
  FULFILLED: 'success',
  CANCELLED: 'danger',
  EXPIRED: 'secondary',
  // Lowercase workflow statuses
  pending: 'warning',
  approved: 'info',
  allocated: 'primary',
  completed: 'success',
  cancelled: 'danger',
  accepted: 'info',
  declined: 'danger',
  picked_up: 'primary',
  delivered: 'success',
  verified: 'success',
  rejected: 'danger',
}
