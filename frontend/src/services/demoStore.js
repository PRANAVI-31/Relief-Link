/**
 * Relational local demo store strictly matching the `relief_link` MySQL schema.
 * Used only when the user enables Offline Demo Mode (without a running Spring Boot backend).
 */

const STORE_KEY = 'relieflink_demo_db_v1'

const nowIso = (offsetHours = 0) =>
  new Date(Date.now() + offsetHours * 3600 * 1000).toISOString()

const dateOnly = (offsetDays = 0) => {
  const d = new Date(Date.now() + offsetDays * 86400 * 1000)
  return d.toISOString().slice(0, 10)
}

function createSeedData() {
  return {
    users: [
      {
        user_id: 1,
        full_name: 'Aarav Mehta',
        email: 'admin@relieflink.org',
        phone_number: '9876543210',
        role: 'ADMIN',
        account_status: 'ACTIVE',
        email_verified: 1,
        created_at: nowIso(-120),
        updated_at: nowIso(-120),
      },
      {
        user_id: 2,
        full_name: 'Priya Nair',
        email: 'coordinator@relieflink.org',
        phone_number: '9876501122',
        role: 'COORDINATOR',
        account_status: 'ACTIVE',
        email_verified: 1,
        created_at: nowIso(-100),
        updated_at: nowIso(-100),
      },
      {
        user_id: 3,
        full_name: 'Rohan Kulkarni',
        email: 'partner@sevatrust.org',
        phone_number: '9822113344',
        role: 'PARTNER',
        account_status: 'ACTIVE',
        email_verified: 1,
        created_at: nowIso(-96),
        updated_at: nowIso(-96),
      },
      {
        user_id: 4,
        full_name: 'Meera Iyer',
        email: 'partner.pending@hopeaid.org',
        phone_number: '9811223344',
        role: 'PARTNER',
        account_status: 'ACTIVE',
        email_verified: 1,
        created_at: nowIso(-48),
        updated_at: nowIso(-48),
      },
      {
        user_id: 5,
        full_name: 'Vikram Singh',
        email: 'volunteer@relieflink.org',
        phone_number: '9899887766',
        role: 'VOLUNTEER',
        account_status: 'ACTIVE',
        email_verified: 1,
        created_at: nowIso(-80),
        updated_at: nowIso(-80),
      },
      {
        user_id: 6,
        full_name: 'Ananya Das',
        email: 'ananya.vol@relieflink.org',
        phone_number: '9833445566',
        role: 'VOLUNTEER',
        account_status: 'ACTIVE',
        email_verified: 1,
        created_at: nowIso(-70),
        updated_at: nowIso(-70),
      },
    ],
    coordinator_profiles: [
      {
        profile_id: 1,
        user_id: 2,
        phone_number: '9876501122',
        organization_name: 'District Civic Relief Cell',
        designation: 'Field Relief Coordinator',
        registration_number: 'DCRC-2026-041',
        service_area: 'Ward 4 - Riverfront & East Zone',
        document_reference: 'CERT-COORD-041.pdf',
      },
    ],
    coordinator_applications: [
      {
        application_id: 1,
        user_id: 2,
        verification_status: 'APPROVED',
        reviewed_by: 1,
        submitted_at: nowIso(-99),
        reviewed_at: nowIso(-95),
        review_remarks: 'Credentials verified against district volunteer roster.',
      },
    ],
    partner_organizations: [
      {
        partner_id: 1,
        application_number: 'RL-PART-2026-001',
        organization_name: 'Seva Humanitarian Trust',
        organization_type: 'TRUST',
        organization_description: 'Community water, dry ration, and hygiene kit distribution.',
        owner_user_id: 3,
        contact_person_name: 'Rohan Kulkarni',
        contact_email: 'partner@sevatrust.org',
        contact_phone: '9822113344',
        website_url: 'https://sevatrust.example.org',
        registration_type: 'Public Charitable Trust',
        registration_number: 'TR-MH-44921',
        registration_authority: 'Charity Commissioner',
        registration_date: '2018-04-12',
        registration_expiry_date: '2029-04-11',
        service_area: 'East Zone, Riverfront, North Ward',
        address_line: '14 Relief Hub Road, Sector 3',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411001',
        verification_status: 'VERIFIED',
        submitted_at: nowIso(-90),
        reviewed_by: 1,
        reviewed_at: nowIso(-84),
        created_at: nowIso(-92),
        updated_at: nowIso(-84),
      },
      {
        partner_id: 2,
        application_number: 'RL-PART-2026-002',
        organization_name: 'HopeAid Foundation',
        organization_type: 'FOUNDATION',
        organization_description: 'Medical first-aid kits and temporary tarpaulin shelters.',
        owner_user_id: 4,
        contact_person_name: 'Meera Iyer',
        contact_email: 'partner.pending@hopeaid.org',
        contact_phone: '9811223344',
        website_url: 'https://hopeaid.example.org',
        registration_type: 'Section 8 Non-Profit',
        registration_number: 'S8-2021-8831',
        registration_authority: 'Ministry of Corporate Affairs',
        registration_date: '2021-07-01',
        registration_expiry_date: '2031-06-30',
        service_area: 'South Camp, Old Market',
        address_line: '88 Link Avenue',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411004',
        verification_status: 'PENDING',
        submitted_at: nowIso(-36),
        reviewed_by: null,
        reviewed_at: null,
        created_at: nowIso(-40),
        updated_at: nowIso(-36),
      },
    ],
    partner_documents: [
      {
        document_id: 1,
        partner_id: 1,
        document_type: 'TRUST_DEED',
        document_name: 'Seva Trust Registration Deed',
        document_number: 'TR-MH-44921',
        issuing_authority: 'Charity Commissioner',
        file_path: '/uploads/partners/1/trust_deed.pdf',
        mime_type: 'application/pdf',
        file_size: 482910,
        uploaded_at: nowIso(-90),
      },
      {
        document_id: 2,
        partner_id: 2,
        document_type: 'SECTION_8_COMPANY_CERTIFICATE',
        document_name: 'HopeAid Incorporation Certificate',
        document_number: 'S8-2021-8831',
        issuing_authority: 'MCA Registrar',
        file_path: '/uploads/partners/2/section8_cert.pdf',
        mime_type: 'application/pdf',
        file_size: 319400,
        uploaded_at: nowIso(-36),
      },
    ],
    partner_verification_reviews: [
      {
        review_id: 1,
        partner_id: 1,
        admin_user_id: 1,
        previous_status: 'PENDING',
        new_status: 'VERIFIED',
        review_action: 'APPROVE',
        review_remarks: 'Trust deed and active registration verified.',
        reviewed_at: nowIso(-84),
      },
    ],
    volunteer_profile: [
      {
        profile_id: 1,
        user_id: 5,
        age: 27,
        address: '21 Green Park Lane',
        city: 'Pune',
        state: 'Maharashtra',
        skills: 'Light truck driving, First Aid certified, Supply sorting',
        availability: 'Weekdays & Weekends (07:00 - 20:00)',
        experience: '3 years community flood response volunteer',
        emergency_contact: '9800112233',
        availability_status: 'AVAILABLE',
      },
      {
        profile_id: 2,
        user_id: 6,
        age: 24,
        address: '9 Station Road',
        city: 'Pune',
        state: 'Maharashtra',
        skills: 'Inventory coordination, Two-wheeler rapid delivery',
        availability: 'Evenings & Weekends',
        experience: '1 year NGO logistics support',
        emergency_contact: '9800445566',
        availability_status: 'AVAILABLE',
      },
    ],
    public_need_submissions: [
      {
        submission_id: 1,
        submitter_name: 'Suresh Patil',
        contact_number: '9871100223',
        category: 'Drinking Water',
        quantity: 200,
        unit: 'liters',
        urgency: 'CRITICAL',
        area: 'Ward 4 - Riverfront Colony',
        people_affected: 85,
        description: 'Water pipeline disrupted after overnight storm; safe drinking water needed.',
        status: 'APPROVED',
        reviewed_by: 2,
        reviewed_at: nowIso(-18),
        review_remarks: 'Verified with local ward volunteer; converted to community need.',
        duplicate_of_submission_id: null,
        created_at: nowIso(-20),
      },
      {
        submission_id: 2,
        submitter_name: 'Kavita Joshi',
        contact_number: '9871100998',
        category: 'Dry Rations & Food Kits',
        quantity: 60,
        unit: 'kits',
        urgency: 'HIGH',
        area: 'East Zone - Canal Road',
        people_affected: 140,
        description: 'Community kitchen running low on dry ration kits for displaced families.',
        status: 'PENDING',
        reviewed_by: null,
        reviewed_at: null,
        review_remarks: null,
        duplicate_of_submission_id: null,
        created_at: nowIso(-4),
      },
      {
        submission_id: 3,
        submitter_name: 'Ramesh Rao',
        contact_number: '9871100555',
        category: 'Hygiene & Sanitation',
        quantity: 45,
        unit: 'kits',
        urgency: 'MEDIUM',
        area: 'North Ward - School Shelter',
        people_affected: 90,
        description: 'Temporary shelter requesting soap, sanitizer, and hygiene kits.',
        status: 'PENDING',
        reviewed_by: null,
        reviewed_at: null,
        review_remarks: null,
        duplicate_of_submission_id: null,
        created_at: nowIso(-2),
      },
    ],
    aid_needs: [
      {
        need_id: 1,
        created_by: 2,
        verified_by: 2,
        category: 'Drinking Water',
        quantity: 200,
        unit: 'liters',
        urgency: 'CRITICAL',
        area: 'Ward 4 - Riverfront Colony',
        status: 'VERIFIED',
        created_at: nowIso(-18),
        source_submission_id: 1,
      },
      {
        need_id: 2,
        created_by: 2,
        verified_by: 2,
        category: 'Dry Rations & Food Kits',
        quantity: 100,
        unit: 'kits',
        urgency: 'HIGH',
        area: 'East Zone - Community Hall',
        status: 'VERIFIED',
        created_at: nowIso(-30),
        source_submission_id: null,
      },
      {
        need_id: 3,
        created_by: 2,
        verified_by: 2,
        category: 'Blankets & Clothing',
        quantity: 50,
        unit: 'packs',
        urgency: 'MEDIUM',
        area: 'North Ward - Shelter B',
        status: 'FULFILLED',
        created_at: nowIso(-60),
        source_submission_id: null,
      },
      {
        need_id: 4,
        created_by: 2,
        verified_by: null,
        category: 'Medical & First Aid',
        quantity: 30,
        unit: 'kits',
        urgency: 'HIGH',
        area: 'South Camp - Sector 2',
        status: 'PENDING',
        created_at: nowIso(-6),
        source_submission_id: null,
      },
    ],
    resource_offers: [
      {
        offer_id: 1,
        partner_id: 1,
        category: 'Drinking Water',
        available_quantity: 500,
        description: 'Sealed 20L potable water cans ready at East Hub.',
        unit: 'liters',
        area: 'East Zone & Riverfront',
        availability_start: dateOnly(-2),
        availability_end: dateOnly(10),
        status: 'ACTIVE',
        created_at: nowIso(-48),
        updated_at: nowIso(-48),
      },
      {
        offer_id: 2,
        partner_id: 1,
        category: 'Dry Rations & Food Kits',
        available_quantity: 150,
        description: '7-day family dry ration kits (rice, lentils, oil, salt).',
        unit: 'kits',
        area: 'East Zone & North Ward',
        availability_start: dateOnly(-1),
        availability_end: dateOnly(14),
        status: 'ACTIVE',
        created_at: nowIso(-40),
        updated_at: nowIso(-40),
      },
      {
        offer_id: 3,
        partner_id: 1,
        category: 'Blankets & Clothing',
        available_quantity: 80,
        description: 'Thermal blankets packed in weatherproof bundles.',
        unit: 'packs',
        area: 'North Ward',
        availability_start: dateOnly(-5),
        availability_end: dateOnly(7),
        status: 'ACTIVE',
        created_at: nowIso(-72),
        updated_at: nowIso(-72),
      },
    ],
    allocations: [
      {
        allocation_id: 1,
        need_id: 1,
        offer_id: 1,
        created_by: 2,
        allocated_quantity: 120,
        status: 'allocated',
        created_at: nowIso(-14),
      },
      {
        allocation_id: 2,
        need_id: 2,
        offer_id: 2,
        created_by: 2,
        allocated_quantity: 60,
        status: 'approved',
        created_at: nowIso(-10),
      },
      {
        allocation_id: 3,
        need_id: 3,
        offer_id: 3,
        created_by: 2,
        allocated_quantity: 50,
        status: 'completed',
        created_at: nowIso(-55),
      },
    ],
    dispatch_tasks: [
      {
        dispatch_id: 1,
        allocation_id: 1,
        volunteer_id: 5,
        planned_at: nowIso(-3),
        accepted_at: nowIso(-12),
        picked_up_at: null,
        delivered_at: null,
        status: 'accepted',
        delivery_notes: 'Loading cans at East Hub gate 2.',
        created_at: nowIso(-13),
        updated_at: nowIso(-12),
        assigned_quantity: 120,
        declined_at: null,
      },
      {
        dispatch_id: 2,
        allocation_id: 3,
        volunteer_id: 6,
        planned_at: nowIso(-52),
        accepted_at: nowIso(-51),
        picked_up_at: nowIso(-50),
        delivered_at: nowIso(-48),
        status: 'delivered',
        delivery_notes: 'Handed over at Shelter B store room; shelter lead signed receipt.',
        created_at: nowIso(-54),
        updated_at: nowIso(-48),
        assigned_quantity: 50,
        declined_at: null,
      },
    ],
    delivery_proof: [
      {
        proof_id: 1,
        dispatch_id: 2,
        proof_url: 'https://storage.example.org/proofs/dispatch-2-signed-receipt.jpg',
        submitted_at: nowIso(-47),
        verification_status: 'verified',
        reviewed_by: 2,
        reviewed_at: nowIso(-46),
        reviewer_notes: 'Signed receipt and quantity count (50 packs) verified.',
      },
    ],
    audit_events: [
      {
        audit_id: 1,
        actor_id: 1,
        entity_type: 'partner_organizations',
        entity_id: 1,
        action: 'VERIFY_PARTNER',
        description: 'Approved Seva Humanitarian Trust verification.',
        ip_address: '127.0.0.1',
        created_at: nowIso(-84),
      },
      {
        audit_id: 2,
        actor_id: 2,
        entity_type: 'public_need_submissions',
        entity_id: 1,
        action: 'APPROVE_SUBMISSION',
        description: 'Approved submission #1 and created aid_needs #1.',
        ip_address: '127.0.0.1',
        created_at: nowIso(-18),
      },
      {
        audit_id: 3,
        actor_id: 2,
        entity_type: 'allocations',
        entity_id: 1,
        action: 'CREATE_ALLOCATION',
        description: 'Allocated 120 liters from offer #1 to need #1.',
        ip_address: '127.0.0.1',
        created_at: nowIso(-14),
      },
      {
        audit_id: 4,
        actor_id: 2,
        entity_type: 'delivery_proof',
        entity_id: 1,
        action: 'VERIFY_DELIVERY_PROOF',
        description: 'Verified delivery proof #1 and fulfilled need #3.',
        ip_address: '127.0.0.1',
        created_at: nowIso(-46),
      },
    ],
  }
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore storage parse failure
  }
  const seed = createSeedData()
  saveDb(seed)
  return seed
}

function saveDb(db) {
  localStorage.setItem(STORE_KEY, JSON.stringify(db))
}

function nextId(rows, pkField) {
  return rows.reduce((max, r) => Math.max(max, Number(r[pkField]) || 0), 0) + 1
}

function demoError(message, status = 422, fieldErrors = {}) {
  const err = new Error(message)
  err.isDemoError = true
  err.status = status
  err.fieldErrors = fieldErrors
  return err
}

function recordAudit(db, actorId, entityType, entityId, action, description) {
  db.audit_events.unshift({
    audit_id: nextId(db.audit_events, 'audit_id'),
    actor_id: actorId,
    entity_type: entityType,
    entity_id: entityId,
    action,
    description,
    ip_address: '127.0.0.1',
    created_at: nowIso(),
  })
}

export function getOfferAllocatedQty(db, offerId) {
  return db.allocations
    .filter((a) => a.offer_id === offerId && a.status !== 'cancelled')
    .reduce((sum, a) => sum + a.allocated_quantity, 0)
}

export function getNeedAllocatedQty(db, needId) {
  return db.allocations
    .filter((a) => a.need_id === needId && a.status !== 'cancelled')
    .reduce((sum, a) => sum + a.allocated_quantity, 0)
}

export function getAllocationDispatchedQty(db, allocationId) {
  return db.dispatch_tasks
    .filter(
      (d) =>
        d.allocation_id === allocationId &&
        d.status !== 'declined' &&
        d.status !== 'cancelled',
    )
    .reduce((sum, d) => sum + d.assigned_quantity, 0)
}

export const demoStore = {
  reset() {
    const seed = createSeedData()
    saveDb(seed)
    return seed
  },

  login({ email }) {
    const db = loadDb()
    const user = db.users.find(
      (u) => u.email.toLowerCase() === String(email || '').trim().toLowerCase(),
    )
    if (!user) throw demoError('Invalid email or password.', 401)
    if (user.account_status !== 'ACTIVE') {
      throw demoError(`Account is ${user.account_status}. Contact an administrator.`, 403)
    }
    return { token: `demo-jwt-${user.user_id}-${user.role}`, user }
  },

  register(payload) {
    const db = loadDb()
    const exists = db.users.some(
      (u) => u.email.toLowerCase() === String(payload.email || '').trim().toLowerCase(),
    )
    if (exists) throw demoError('An account with this email already exists.', 409)
    const allowedRoles = ['PARTNER', 'COORDINATOR', 'VOLUNTEER']
    const role = allowedRoles.includes(payload.role) ? payload.role : 'VOLUNTEER'
    const userId = nextId(db.users, 'user_id')
    const newUser = {
      user_id: userId,
      full_name: payload.full_name.trim(),
      email: payload.email.trim(),
      phone_number: payload.phone_number.trim(),
      role,
      account_status: 'ACTIVE',
      email_verified: 1,
      created_at: nowIso(),
      updated_at: nowIso(),
    }
    db.users.push(newUser)

    if (role === 'VOLUNTEER') {
      db.volunteer_profile.push({
        profile_id: nextId(db.volunteer_profile, 'profile_id'),
        user_id: userId,
        age: null,
        address: '',
        city: '',
        state: '',
        skills: '',
        availability: '',
        experience: '',
        emergency_contact: '',
        availability_status: 'UNAVAILABLE',
      })
    } else if (role === 'COORDINATOR') {
      db.coordinator_profiles.push({
        profile_id: nextId(db.coordinator_profiles, 'profile_id'),
        user_id: userId,
        phone_number: newUser.phone_number,
        organization_name: payload.organization_name || '',
        designation: payload.designation || '',
        registration_number: payload.registration_number || '',
        service_area: payload.service_area || '',
        document_reference: payload.document_reference || '',
      })
      db.coordinator_applications.push({
        application_id: nextId(db.coordinator_applications, 'application_id'),
        user_id: userId,
        verification_status: 'PENDING',
        reviewed_by: null,
        submitted_at: nowIso(),
        reviewed_at: null,
        review_remarks: null,
      })
    }

    recordAudit(db, userId, 'users', userId, 'REGISTER_USER', `Registered new ${role} account.`)
    saveDb(db)
    return { token: `demo-jwt-${userId}-${role}`, user: newUser }
  },

  getPublicNeedsSummary() {
    const db = loadDb()
    // Privacy rule: exclude personal submitter fields; show aggregated/approximate community needs
    const visibleNeeds = db.aid_needs.filter((n) => n.status !== 'CANCELLED')
    const byCategoryMap = new Map()
    const byAreaMap = new Map()

    visibleNeeds.forEach((n) => {
      const allocQty = getNeedAllocatedQty(db, n.need_id)
      const catEntry = byCategoryMap.get(n.category) || {
        category: n.category,
        requested_quantity: 0,
        allocated_quantity: 0,
        need_count: 0,
      }
      catEntry.requested_quantity += n.quantity
      catEntry.allocated_quantity += Math.min(n.quantity, allocQty)
      catEntry.need_count += 1
      byCategoryMap.set(n.category, catEntry)

      const approxArea = n.area.split('-')[0].trim()
      const areaKey = `${approxArea}::${n.category}`
      const areaEntry = byAreaMap.get(areaKey) || {
        approximate_area: approxArea,
        category: n.category,
        unit: n.unit,
        urgency: n.urgency,
        status: n.status,
        total_quantity: 0,
        allocated_quantity: 0,
      }
      areaEntry.total_quantity += n.quantity
      areaEntry.allocated_quantity += Math.min(n.quantity, allocQty)
      byAreaMap.set(areaKey, areaEntry)
    })

    return {
      totals: {
        verified_open_needs: db.aid_needs.filter((n) => n.status === 'VERIFIED').length,
        fulfilled_needs: db.aid_needs.filter((n) => n.status === 'FULFILLED').length,
        active_offers: db.resource_offers.filter((o) => o.status === 'ACTIVE').length,
        verified_partners: db.partner_organizations.filter(
          (p) => p.verification_status === 'VERIFIED',
        ).length,
      },
      by_category: Array.from(byCategoryMap.values()),
      aggregated_needs: Array.from(byAreaMap.values()),
    }
  },

  submitPublicNeed(payload) {
    const db = loadDb()
    if (!payload.quantity || Number(payload.quantity) <= 0) {
      throw demoError('Quantity must be greater than 0.', 400, { quantity: 'Must be > 0' })
    }
    if (payload.people_affected !== null && payload.people_affected !== '' && Number(payload.people_affected) <= 0) {
      throw demoError('People affected must be greater than 0.', 400, {
        people_affected: 'Must be > 0',
      })
    }
    const submission = {
      submission_id: nextId(db.public_need_submissions, 'submission_id'),
      submitter_name: payload.submitter_name.trim(),
      contact_number: payload.contact_number.trim(),
      category: payload.category,
      quantity: Number(payload.quantity),
      unit: payload.unit,
      urgency: payload.urgency || 'MEDIUM',
      area: payload.area.trim(),
      people_affected: payload.people_affected ? Number(payload.people_affected) : null,
      description: payload.description?.trim() || null,
      status: 'PENDING',
      reviewed_by: null,
      reviewed_at: null,
      review_remarks: null,
      duplicate_of_submission_id: null,
      created_at: nowIso(),
    }
    db.public_need_submissions.unshift(submission)
    saveDb(db)
    return submission
  },

  // --- Coordinator APIs ---
  getCoordinatorMe(userId) {
    const db = loadDb()
    return {
      profile: db.coordinator_profiles.find((p) => p.user_id === userId) || null,
      application: db.coordinator_applications.find((a) => a.user_id === userId) || null,
    }
  },

  updateCoordinatorProfile(userId, payload) {
    const db = loadDb()
    let profile = db.coordinator_profiles.find((p) => p.user_id === userId)
    if (!profile) {
      profile = {
        profile_id: nextId(db.coordinator_profiles, 'profile_id'),
        user_id: userId,
      }
      db.coordinator_profiles.push(profile)
    }
    Object.assign(profile, {
      phone_number: payload.phone_number || null,
      organization_name: payload.organization_name || null,
      designation: payload.designation || null,
      registration_number: payload.registration_number || null,
      service_area: payload.service_area || null,
      document_reference: payload.document_reference || null,
    })
    recordAudit(db, userId, 'coordinator_profiles', profile.profile_id, 'UPDATE_COORDINATOR_PROFILE', 'Updated coordinator profile details.')
    saveDb(db)
    return profile
  },

  getPublicSubmissions() {
    const db = loadDb()
    return db.public_need_submissions
  },

  reviewPublicSubmission(submissionId, coordinatorId, payload) {
    const db = loadDb()
    const sub = db.public_need_submissions.find((s) => s.submission_id === Number(submissionId))
    if (!sub) throw demoError('Submission not found.', 404)
    if (!['APPROVED', 'REJECTED', 'NEEDS_CLARIFICATION', 'DUPLICATE'].includes(payload.status)) {
      throw demoError('Invalid submission review status.', 400)
    }
    if (payload.status === 'DUPLICATE' && !payload.duplicate_of_submission_id) {
      throw demoError('Please select the original submission ID when marking as DUPLICATE.', 400)
    }

    sub.status = payload.status
    sub.reviewed_by = coordinatorId
    sub.reviewed_at = nowIso()
    sub.review_remarks = payload.review_remarks || null
    sub.duplicate_of_submission_id =
      payload.status === 'DUPLICATE' ? Number(payload.duplicate_of_submission_id) : null

    let createdNeed = null
    if (payload.status === 'APPROVED') {
      const alreadyConverted = db.aid_needs.find((n) => n.source_submission_id === sub.submission_id)
      if (alreadyConverted) {
        throw demoError('This submission was already converted to an aid need.', 409)
      }
      createdNeed = {
        need_id: nextId(db.aid_needs, 'need_id'),
        created_by: coordinatorId,
        verified_by: coordinatorId,
        category: sub.category,
        quantity: sub.quantity,
        unit: sub.unit,
        urgency: sub.urgency,
        area: sub.area,
        status: 'VERIFIED',
        created_at: nowIso(),
        source_submission_id: sub.submission_id,
      }
      db.aid_needs.unshift(createdNeed)
    }

    recordAudit(
      db,
      coordinatorId,
      'public_need_submissions',
      sub.submission_id,
      `REVIEW_SUBMISSION_${payload.status}`,
      createdNeed
        ? `Approved submission #${sub.submission_id} and created verified need #${createdNeed.need_id}.`
        : `Marked submission #${sub.submission_id} as ${payload.status}.`,
    )
    saveDb(db)
    return { submission: sub, createdNeed }
  },

  getNeeds(filters = {}) {
    const db = loadDb()
    return db.aid_needs
      .map((n) => {
        const allocated_quantity = getNeedAllocatedQty(db, n.need_id)
        const creator = db.users.find((u) => u.user_id === n.created_by)
        const verifier = db.users.find((u) => u.user_id === n.verified_by)
        return {
          ...n,
          allocated_quantity,
          remaining_quantity: Math.max(0, n.quantity - allocated_quantity),
          created_by_name: creator?.full_name || `User #${n.created_by}`,
          verified_by_name: verifier?.full_name || null,
        }
      })
      .filter((n) => {
        if (filters.status && n.status !== filters.status) return false
        if (filters.urgency && n.urgency !== filters.urgency) return false
        if (
          filters.area &&
          !n.area.toLowerCase().includes(filters.area.trim().toLowerCase())
        ) {
          return false
        }
        if (
          filters.search &&
          !`${n.category} ${n.area} ${n.need_id}`
            .toLowerCase()
            .includes(filters.search.trim().toLowerCase())
        ) {
          return false
        }
        return true
      })
  },

  createNeed(coordinatorId, payload) {
    const db = loadDb()
    if (!payload.quantity || Number(payload.quantity) <= 0) {
      throw demoError('Quantity must be greater than 0.', 400)
    }
    const need = {
      need_id: nextId(db.aid_needs, 'need_id'),
      created_by: coordinatorId,
      verified_by: null,
      category: payload.category,
      quantity: Number(payload.quantity),
      unit: payload.unit,
      urgency: payload.urgency || 'MEDIUM',
      area: payload.area.trim(),
      status: 'PENDING',
      created_at: nowIso(),
      source_submission_id: null,
    }
    db.aid_needs.unshift(need)
    recordAudit(
      db,
      coordinatorId,
      'aid_needs',
      need.need_id,
      'CREATE_NEED',
      `Created community need #${need.need_id} (${need.category}, ${need.quantity} ${need.unit}).`,
    )
    saveDb(db)
    return need
  },

  verifyNeed(needId, coordinatorId) {
    const db = loadDb()
    const need = db.aid_needs.find((n) => n.need_id === Number(needId))
    if (!need) throw demoError('Need not found.', 404)
    if (need.status !== 'PENDING') {
      throw demoError('Only PENDING needs can be verified.', 409)
    }
    need.status = 'VERIFIED'
    need.verified_by = coordinatorId
    recordAudit(db, coordinatorId, 'aid_needs', need.need_id, 'VERIFY_NEED', `Verified need #${need.need_id}.`)
    saveDb(db)
    return need
  },

  cancelNeed(needId, coordinatorId) {
    const db = loadDb()
    const need = db.aid_needs.find((n) => n.need_id === Number(needId))
    if (!need) throw demoError('Need not found.', 404)
    if (need.status === 'FULFILLED') {
      throw demoError('Fulfilled needs cannot be cancelled.', 422)
    }
    need.status = 'CANCELLED'
    recordAudit(db, coordinatorId, 'aid_needs', need.need_id, 'CANCEL_NEED', `Cancelled need #${need.need_id}.`)
    saveDb(db)
    return need
  },

  getOffers(filters = {}) {
    const db = loadDb()
    return db.resource_offers
      .map((o) => {
        const partner = db.partner_organizations.find((p) => p.partner_id === o.partner_id)
        const allocated_quantity = getOfferAllocatedQty(db, o.offer_id)
        return {
          ...o,
          organization_name: partner?.organization_name || `Partner #${o.partner_id}`,
          partner_verification_status: partner?.verification_status || 'PENDING',
          allocated_quantity,
          remaining_quantity: Math.max(0, o.available_quantity - allocated_quantity),
        }
      })
      .filter((o) => {
        if (filters.partner_id && o.partner_id !== Number(filters.partner_id)) return false
        if (filters.status && o.status !== filters.status) return false
        if (filters.category && o.category !== filters.category) return false
        if (
          filters.search &&
          !`${o.category} ${o.area} ${o.organization_name}`
            .toLowerCase()
            .includes(filters.search.trim().toLowerCase())
        ) {
          return false
        }
        return true
      })
  },

  getAllocations() {
    const db = loadDb()
    return db.allocations.map((a) => {
      const need = db.aid_needs.find((n) => n.need_id === a.need_id)
      const offer = db.resource_offers.find((o) => o.offer_id === a.offer_id)
      const partner = offer
        ? db.partner_organizations.find((p) => p.partner_id === offer.partner_id)
        : null
      const creator = db.users.find((u) => u.user_id === a.created_by)
      const dispatched_quantity = getAllocationDispatchedQty(db, a.allocation_id)
      return {
        ...a,
        need_category: need?.category,
        need_area: need?.area,
        need_unit: need?.unit,
        need_urgency: need?.urgency,
        need_status: need?.status,
        offer_area: offer?.area,
        partner_name: partner?.organization_name,
        created_by_name: creator?.full_name || `User #${a.created_by}`,
        dispatched_quantity,
        remaining_to_dispatch: Math.max(0, a.allocated_quantity - dispatched_quantity),
      }
    })
  },

  createAllocation(needId, coordinatorId, { offer_id, allocated_quantity }) {
    const db = loadDb()
    const need = db.aid_needs.find((n) => n.need_id === Number(needId))
    if (!need) throw demoError('Aid need not found.', 404)
    if (need.status !== 'VERIFIED') {
      throw demoError('Allocations can only be made against VERIFIED needs.', 422)
    }

    const offer = db.resource_offers.find((o) => o.offer_id === Number(offer_id))
    if (!offer) throw demoError('Resource offer not found.', 404)
    if (offer.status !== 'ACTIVE') {
      throw demoError('Selected offer is not ACTIVE.', 422)
    }

    const partner = db.partner_organizations.find((p) => p.partner_id === offer.partner_id)
    if (!partner || partner.verification_status !== 'VERIFIED') {
      throw demoError('Cannot allocate from an unverified partner organization.', 422)
    }

    const qty = Number(allocated_quantity)
    if (!qty || qty <= 0) {
      throw demoError('Allocated quantity must be greater than 0.', 400)
    }

    const offerRemaining = offer.available_quantity - getOfferAllocatedQty(db, offer.offer_id)
    if (qty > offerRemaining) {
      throw demoError(
        `Insufficient offer balance. Only ${offerRemaining} ${offer.unit} remaining on Offer #${offer.offer_id}.`,
        409,
      )
    }

    const needRemaining = need.quantity - getNeedAllocatedQty(db, need.need_id)
    if (qty > needRemaining) {
      throw demoError(
        `Quantity exceeds remaining need balance (${needRemaining} ${need.unit} remaining).`,
        409,
      )
    }

    const allocation = {
      allocation_id: nextId(db.allocations, 'allocation_id'),
      need_id: need.need_id,
      offer_id: offer.offer_id,
      created_by: coordinatorId,
      allocated_quantity: qty,
      status: 'allocated',
      created_at: nowIso(),
    }
    db.allocations.unshift(allocation)
    recordAudit(
      db,
      coordinatorId,
      'allocations',
      allocation.allocation_id,
      'CREATE_ALLOCATION',
      `Allocated ${qty} ${need.unit} from Offer #${offer.offer_id} to Need #${need.need_id}.`,
    )
    saveDb(db)
    return allocation
  },

  updateAllocationStatus(allocationId, coordinatorId, status) {
    const db = loadDb()
    const alloc = db.allocations.find((a) => a.allocation_id === Number(allocationId))
    if (!alloc) throw demoError('Allocation not found.', 404)
    if (alloc.status === 'completed' || alloc.status === 'cancelled') {
      throw demoError(`Allocation #${alloc.allocation_id} is already ${alloc.status}.`, 409)
    }
    alloc.status = status
    recordAudit(
      db,
      coordinatorId,
      'allocations',
      alloc.allocation_id,
      `ALLOCATION_${status.toUpperCase()}`,
      `Updated allocation #${alloc.allocation_id} status to ${status}.`,
    )
    saveDb(db)
    return alloc
  },

  getAvailableVolunteers() {
    const db = loadDb()
    return db.volunteer_profile.map((vp) => {
      const user = db.users.find((u) => u.user_id === vp.user_id)
      return {
        ...vp,
        full_name: user?.full_name || `Volunteer #${vp.user_id}`,
        email: user?.email,
        phone_number: user?.phone_number,
        account_status: user?.account_status,
      }
    })
  },

  getDispatches(filters = {}) {
    const db = loadDb()
    return db.dispatch_tasks
      .map((d) => {
        const alloc = db.allocations.find((a) => a.allocation_id === d.allocation_id)
        const need = alloc ? db.aid_needs.find((n) => n.need_id === alloc.need_id) : null
        const offer = alloc ? db.resource_offers.find((o) => o.offer_id === alloc.offer_id) : null
        const partner = offer
          ? db.partner_organizations.find((p) => p.partner_id === offer.partner_id)
          : null
        const volunteer = db.users.find((u) => u.user_id === d.volunteer_id)
        const proof = db.delivery_proof.find((p) => p.dispatch_id === d.dispatch_id) || null
        return {
          ...d,
          need_id: need?.need_id,
          category: need?.category,
          unit: need?.unit,
          area: need?.area,
          urgency: need?.urgency,
          pickup_area: offer?.area,
          partner_name: partner?.organization_name,
          volunteer_name: volunteer?.full_name || `Volunteer #${d.volunteer_id}`,
          volunteer_phone: volunteer?.phone_number,
          proof,
        }
      })
      .filter((d) => {
        if (filters.volunteer_id && d.volunteer_id !== Number(filters.volunteer_id)) return false
        if (filters.status && d.status !== filters.status) return false
        return true
      })
  },

  createDispatch(coordinatorId, payload) {
    const db = loadDb()
    const alloc = db.allocations.find((a) => a.allocation_id === Number(payload.allocation_id))
    if (!alloc) throw demoError('Allocation not found.', 404)
    if (alloc.status === 'cancelled' || alloc.status === 'completed') {
      throw demoError(`Cannot dispatch an allocation with status ${alloc.status}.`, 422)
    }

    const volunteer = db.volunteer_profile.find((v) => v.user_id === Number(payload.volunteer_id))
    if (!volunteer) throw demoError('Selected volunteer profile not found.', 404)
    if (volunteer.availability_status !== 'AVAILABLE') {
      throw demoError('Selected volunteer is currently UNAVAILABLE.', 422)
    }

    const qty = Number(payload.assigned_quantity)
    if (!qty || qty <= 0) throw demoError('Assigned quantity must be greater than 0.', 400)

    const remaining = alloc.allocated_quantity - getAllocationDispatchedQty(db, alloc.allocation_id)
    if (qty > remaining) {
      throw demoError(
        `Assigned quantity (${qty}) exceeds remaining undispatched allocation (${remaining}).`,
        409,
      )
    }

    const task = {
      dispatch_id: nextId(db.dispatch_tasks, 'dispatch_id'),
      allocation_id: alloc.allocation_id,
      volunteer_id: volunteer.user_id,
      planned_at: payload.planned_at ? new Date(payload.planned_at).toISOString() : nowIso(4),
      accepted_at: null,
      picked_up_at: null,
      delivered_at: null,
      declined_at: null,
      status: 'pending',
      delivery_notes: payload.delivery_notes?.trim() || null,
      created_at: nowIso(),
      updated_at: nowIso(),
      assigned_quantity: qty,
    }
    db.dispatch_tasks.unshift(task)
    recordAudit(
      db,
      coordinatorId,
      'dispatch_tasks',
      task.dispatch_id,
      'CREATE_DISPATCH',
      `Created dispatch #${task.dispatch_id} (${qty} units) for Volunteer #${volunteer.user_id}.`,
    )
    saveDb(db)
    return task
  },

  updateDispatchStatus(dispatchId, actorId, { status, delivery_notes }) {
    const db = loadDb()
    const task = db.dispatch_tasks.find((d) => d.dispatch_id === Number(dispatchId))
    if (!task) throw demoError('Dispatch task not found.', 404)

    const validTransitions = {
      pending: ['accepted', 'declined', 'cancelled'],
      accepted: ['picked_up', 'cancelled'],
      picked_up: ['delivered', 'cancelled'],
      declined: [],
      delivered: [],
      cancelled: [],
    }
    if (!validTransitions[task.status]?.includes(status)) {
      throw demoError(
        `Invalid status transition from '${task.status}' to '${status}'.`,
        409,
      )
    }

    task.status = status
    task.updated_at = nowIso()
    if (delivery_notes !== undefined) task.delivery_notes = delivery_notes || task.delivery_notes
    if (status === 'accepted') task.accepted_at = nowIso()
    if (status === 'declined') task.declined_at = nowIso()
    if (status === 'picked_up') task.picked_up_at = nowIso()
    if (status === 'delivered') task.delivered_at = nowIso()

    recordAudit(
      db,
      actorId,
      'dispatch_tasks',
      task.dispatch_id,
      `DISPATCH_${status.toUpperCase()}`,
      `Dispatch #${task.dispatch_id} transitioned to ${status}.`,
    )
    saveDb(db)
    return task
  },

  confirmDeliveryProof(dispatchId, actorId, { proof_url, delivery_notes }) {
    const db = loadDb()
    const task = db.dispatch_tasks.find((d) => d.dispatch_id === Number(dispatchId))
    if (!task) throw demoError('Dispatch task not found.', 404)
    if (task.status !== 'picked_up' && task.status !== 'delivered') {
      throw demoError('Delivery proof can only be submitted after pickup or delivery.', 422)
    }
    if (!proof_url || !proof_url.trim()) {
      throw demoError('Proof URL is required.', 400)
    }

    if (task.status === 'picked_up') {
      task.status = 'delivered'
      task.delivered_at = nowIso()
      task.updated_at = nowIso()
    }
    if (delivery_notes) task.delivery_notes = delivery_notes

    const existing = db.delivery_proof.find((p) => p.dispatch_id === task.dispatch_id)
    let proof
    if (existing) {
      existing.proof_url = proof_url.trim()
      existing.submitted_at = nowIso()
      existing.verification_status = 'pending'
      existing.reviewed_by = null
      existing.reviewed_at = null
      existing.reviewer_notes = null
      proof = existing
    } else {
      proof = {
        proof_id: nextId(db.delivery_proof, 'proof_id'),
        dispatch_id: task.dispatch_id,
        proof_url: proof_url.trim(),
        submitted_at: nowIso(),
        verification_status: 'pending',
        reviewed_by: null,
        reviewed_at: null,
        reviewer_notes: null,
      }
      db.delivery_proof.unshift(proof)
    }

    recordAudit(
      db,
      actorId,
      'delivery_proof',
      proof.proof_id,
      'SUBMIT_DELIVERY_PROOF',
      `Submitted delivery proof #${proof.proof_id} for dispatch #${task.dispatch_id}.`,
    )
    saveDb(db)
    return proof
  },

  reviewDeliveryProof(proofId, coordinatorId, { verification_status, reviewer_notes }) {
    const db = loadDb()
    const proof = db.delivery_proof.find((p) => p.proof_id === Number(proofId))
    if (!proof) throw demoError('Delivery proof not found.', 404)
    if (!['verified', 'rejected'].includes(verification_status)) {
      throw demoError('Verification status must be verified or rejected.', 400)
    }

    proof.verification_status = verification_status
    proof.reviewed_by = coordinatorId
    proof.reviewed_at = nowIso()
    proof.reviewer_notes = reviewer_notes || null

    if (verification_status === 'verified') {
      const task = db.dispatch_tasks.find((d) => d.dispatch_id === proof.dispatch_id)
      const alloc = task ? db.allocations.find((a) => a.allocation_id === task.allocation_id) : null
      if (alloc) {
        alloc.status = 'completed'
        const need = db.aid_needs.find((n) => n.need_id === alloc.need_id)
        if (need) {
          const completedQty = db.allocations
            .filter((a) => a.need_id === need.need_id && a.status === 'completed')
            .reduce((s, a) => s + a.allocated_quantity, 0)
          if (completedQty >= need.quantity || need.status === 'VERIFIED') {
            // Mandatory rule: A need is fulfilled only when delivery is acknowledged/reviewed by authorized coordinator
            if (completedQty >= need.quantity) {
              need.status = 'FULFILLED'
            }
          }
        }
      }
    }

    recordAudit(
      db,
      coordinatorId,
      'delivery_proof',
      proof.proof_id,
      `REVIEW_PROOF_${verification_status.toUpperCase()}`,
      `Reviewed delivery proof #${proof.proof_id} as ${verification_status}.`,
    )
    saveDb(db)
    return proof
  },

  getFulfilmentReport(filters = {}) {
    const db = loadDb()
    const needs = db.aid_needs.filter((n) => {
      if (filters.area && !n.area.toLowerCase().includes(filters.area.toLowerCase())) return false
      if (filters.category && n.category !== filters.category) return false
      if (filters.from && new Date(n.created_at) < new Date(filters.from)) return false
      if (filters.to && new Date(n.created_at) > new Date(`${filters.to}T23:59:59`)) return false
      return true
    })

    const byCategory = {}
    needs.forEach((n) => {
      if (!byCategory[n.category]) {
        byCategory[n.category] = {
          category: n.category,
          total_needed: 0,
          allocated: 0,
          verified_fulfilled: 0,
          needs_count: 0,
          fulfilled_count: 0,
        }
      }
      const allocQty = getNeedAllocatedQty(db, n.need_id)
      const completedQty = db.allocations
        .filter((a) => a.need_id === n.need_id && a.status === 'completed')
        .reduce((s, a) => s + a.allocated_quantity, 0)
      byCategory[n.category].total_needed += n.quantity
      byCategory[n.category].allocated += allocQty
      byCategory[n.category].verified_fulfilled += completedQty
      byCategory[n.category].needs_count += 1
      if (n.status === 'FULFILLED') byCategory[n.category].fulfilled_count += 1
    })

    return {
      summary: {
        total_needs: needs.length,
        verified_needs: needs.filter((n) => n.status === 'VERIFIED').length,
        fulfilled_needs: needs.filter((n) => n.status === 'FULFILLED').length,
        total_allocations: db.allocations.filter((a) => a.status !== 'cancelled').length,
        verified_deliveries: db.delivery_proof.filter((p) => p.verification_status === 'verified')
          .length,
      },
      by_category: Object.values(byCategory),
      needs: needs.map((n) => ({
        ...n,
        allocated_quantity: getNeedAllocatedQty(db, n.need_id),
      })),
    }
  },

  getAuditEvents() {
    const db = loadDb()
    return db.audit_events.map((e) => {
      const actor = db.users.find((u) => u.user_id === e.actor_id)
      return {
        ...e,
        actor_name: actor?.full_name || `User #${e.actor_id}`,
        actor_role: actor?.role || 'UNKNOWN',
      }
    })
  },

  // --- Partner APIs ---
  getMyPartnerProfile(userId) {
    const db = loadDb()
    const org = db.partner_organizations.find((p) => p.owner_user_id === userId) || null
    if (!org) return { organization: null, documents: [], reviews: [] }
    return {
      organization: org,
      documents: db.partner_documents.filter((d) => d.partner_id === org.partner_id),
      reviews: db.partner_verification_reviews.filter((r) => r.partner_id === org.partner_id),
    }
  },

  registerOrUpdatePartner(userId, payload) {
    const db = loadDb()
    let org = db.partner_organizations.find((p) => p.owner_user_id === userId)
    if (org) {
      Object.assign(org, {
        ...payload,
        verification_status:
          org.verification_status === 'NEEDS_CORRECTION' ? 'PENDING' : org.verification_status,
        updated_at: nowIso(),
      })
      recordAudit(db, userId, 'partner_organizations', org.partner_id, 'UPDATE_PARTNER', `Updated partner application ${org.application_number}.`)
    } else {
      const partnerId = nextId(db.partner_organizations, 'partner_id')
      org = {
        partner_id: partnerId,
        application_number: `RL-PART-2026-${String(partnerId).padStart(3, '0')}`,
        ...payload,
        owner_user_id: userId,
        verification_status: 'PENDING',
        submitted_at: nowIso(),
        reviewed_by: null,
        reviewed_at: null,
        created_at: nowIso(),
        updated_at: nowIso(),
      }
      db.partner_organizations.unshift(org)
      recordAudit(db, userId, 'partner_organizations', org.partner_id, 'REGISTER_PARTNER', `Submitted partner registration ${org.application_number}.`)
    }
    saveDb(db)
    return org
  },

  addPartnerDocument(userId, partnerId, payload) {
    const db = loadDb()
    const org = db.partner_organizations.find((p) => p.partner_id === Number(partnerId))
    if (!org) throw demoError('Partner organization not found.', 404)
    if (org.owner_user_id !== userId) throw demoError('Unauthorized partner document upload.', 403)
    const doc = {
      document_id: nextId(db.partner_documents, 'document_id'),
      partner_id: org.partner_id,
      document_type: payload.document_type,
      document_name: payload.document_name.trim(),
      document_number: payload.document_number?.trim() || null,
      issuing_authority: payload.issuing_authority?.trim() || null,
      file_path: payload.file_path.trim(),
      mime_type: payload.mime_type || 'application/pdf',
      file_size: Number(payload.file_size) || 102400,
      uploaded_at: nowIso(),
    }
    db.partner_documents.unshift(doc)
    recordAudit(db, userId, 'partner_documents', doc.document_id, 'UPLOAD_PARTNER_DOCUMENT', `Uploaded ${doc.document_type} for partner #${org.partner_id}.`)
    saveDb(db)
    return doc
  },

  createOffer(userId, payload) {
    const db = loadDb()
    const org = db.partner_organizations.find((p) => p.owner_user_id === userId)
    if (!org) throw demoError('Please complete partner organization registration first.', 422)
    if (org.verification_status !== 'VERIFIED') {
      throw demoError('Only VERIFIED partner organizations can publish resource offers.', 403)
    }
    if (!payload.available_quantity || Number(payload.available_quantity) <= 0) {
      throw demoError('Available quantity must be greater than 0.', 400)
    }
    if (
      payload.availability_start &&
      payload.availability_end &&
      new Date(payload.availability_end) < new Date(payload.availability_start)
    ) {
      throw demoError('Availability end date cannot be earlier than start date.', 400)
    }
    const offer = {
      offer_id: nextId(db.resource_offers, 'offer_id'),
      partner_id: org.partner_id,
      category: payload.category,
      available_quantity: Number(payload.available_quantity),
      description: payload.description?.trim() || null,
      unit: payload.unit,
      area: payload.area.trim(),
      availability_start: payload.availability_start || null,
      availability_end: payload.availability_end || null,
      status: 'ACTIVE',
      created_at: nowIso(),
      updated_at: nowIso(),
    }
    db.resource_offers.unshift(offer)
    recordAudit(db, userId, 'resource_offers', offer.offer_id, 'CREATE_OFFER', `Published offer #${offer.offer_id} (${offer.category}).`)
    saveDb(db)
    return offer
  },

  updateOfferStatus(userId, offerId, status) {
    const db = loadDb()
    const org = db.partner_organizations.find((p) => p.owner_user_id === userId)
    const offer = db.resource_offers.find((o) => o.offer_id === Number(offerId))
    if (!offer) throw demoError('Offer not found.', 404)
    if (!org || offer.partner_id !== org.partner_id) throw demoError('Unauthorized offer modification.', 403)
    offer.status = status
    offer.updated_at = nowIso()
    recordAudit(db, userId, 'resource_offers', offer.offer_id, 'UPDATE_OFFER_STATUS', `Updated offer #${offer.offer_id} status to ${status}.`)
    saveDb(db)
    return offer
  },

  updateOffer(userId, offerId, payload) {
    const db = loadDb()
    const org = db.partner_organizations.find((p) => p.owner_user_id === userId)
    const offer = db.resource_offers.find((o) => o.offer_id === Number(offerId))
    if (!offer) throw demoError('Offer not found.', 404)
    if (!org || offer.partner_id !== org.partner_id) throw demoError('Unauthorized offer modification.', 403)

    const newQty = Number(payload.available_quantity)
    const allocatedQty = getOfferAllocatedQty(db, offer.offer_id)
    if (!newQty || newQty <= 0) {
      throw demoError('Available quantity must be greater than 0.', 400)
    }
    if (newQty < allocatedQty) {
      throw demoError(
        `Available quantity (${newQty}) cannot be lower than already allocated quantity (${allocatedQty}).`,
        409,
      )
    }
    if (
      payload.availability_start &&
      payload.availability_end &&
      new Date(payload.availability_end) < new Date(payload.availability_start)
    ) {
      throw demoError('Availability end date cannot be earlier than start date.', 400)
    }

    Object.assign(offer, {
      category: payload.category,
      available_quantity: newQty,
      description: payload.description?.trim() || null,
      unit: payload.unit,
      area: payload.area.trim(),
      availability_start: payload.availability_start || null,
      availability_end: payload.availability_end || null,
      updated_at: nowIso(),
    })
    recordAudit(db, userId, 'resource_offers', offer.offer_id, 'UPDATE_OFFER', `Updated offer #${offer.offer_id} details.`)
    saveDb(db)
    return offer
  },

  getPartnerAllocations(userId) {
    const db = loadDb()
    const org = db.partner_organizations.find((p) => p.owner_user_id === userId)
    if (!org) return []
    const myOfferIds = new Set(
      db.resource_offers.filter((o) => o.partner_id === org.partner_id).map((o) => o.offer_id),
    )
    return this.getAllocations().filter((a) => myOfferIds.has(a.offer_id))
  },

  // --- Volunteer APIs ---
  getVolunteerProfile(userId) {
    const db = loadDb()
    return db.volunteer_profile.find((v) => v.user_id === userId) || null
  },

  updateVolunteerProfile(userId, payload) {
    const db = loadDb()
    let profile = db.volunteer_profile.find((v) => v.user_id === userId)
    if (!profile) {
      profile = {
        profile_id: nextId(db.volunteer_profile, 'profile_id'),
        user_id: userId,
      }
      db.volunteer_profile.push(profile)
    }
    Object.assign(profile, {
      age: payload.age ? Number(payload.age) : null,
      address: payload.address || null,
      city: payload.city || null,
      state: payload.state || null,
      skills: payload.skills || null,
      availability: payload.availability || null,
      experience: payload.experience || null,
      emergency_contact: payload.emergency_contact || null,
      availability_status: payload.availability_status || 'UNAVAILABLE',
    })
    recordAudit(db, userId, 'volunteer_profile', profile.profile_id, 'UPDATE_VOLUNTEER_PROFILE', `Updated volunteer profile (status: ${profile.availability_status}).`)
    saveDb(db)
    return profile
  },

  // --- Admin APIs ---
  getAllPartners() {
    const db = loadDb()
    return db.partner_organizations.map((org) => ({
      ...org,
      documents: db.partner_documents.filter((d) => d.partner_id === org.partner_id),
      reviews: db.partner_verification_reviews
        .filter((r) => r.partner_id === org.partner_id)
        .map((r) => ({
          ...r,
          admin_name: db.users.find((u) => u.user_id === r.admin_user_id)?.full_name || `Admin #${r.admin_user_id}`,
        })),
    }))
  },

  reviewPartner(partnerId, adminUserId, { review_action, review_remarks }) {
    const db = loadDb()
    const org = db.partner_organizations.find((p) => p.partner_id === Number(partnerId))
    if (!org) throw demoError('Partner organization not found.', 404)

    const statusMap = {
      APPROVE: 'VERIFIED',
      REJECT: 'REJECTED',
      REQUEST_CORRECTION: 'NEEDS_CORRECTION',
    }
    const newStatus = statusMap[review_action]
    if (!newStatus) throw demoError('Invalid review action.', 400)

    const review = {
      review_id: nextId(db.partner_verification_reviews, 'review_id'),
      partner_id: org.partner_id,
      admin_user_id: adminUserId,
      previous_status: org.verification_status,
      new_status: newStatus,
      review_action,
      review_remarks: review_remarks || null,
      reviewed_at: nowIso(),
    }
    db.partner_verification_reviews.unshift(review)
    org.verification_status = newStatus
    org.reviewed_by = adminUserId
    org.reviewed_at = nowIso()
    org.updated_at = nowIso()

    recordAudit(
      db,
      adminUserId,
      'partner_organizations',
      org.partner_id,
      `PARTNER_${review_action}`,
      `Reviewed partner #${org.partner_id} -> ${newStatus}.`,
    )
    saveDb(db)
    return { organization: org, review }
  },

  getCoordinatorApplications() {
    const db = loadDb()
    return db.coordinator_applications.map((app) => {
      const user = db.users.find((u) => u.user_id === app.user_id)
      const profile = db.coordinator_profiles.find((p) => p.user_id === app.user_id)
      return {
        ...app,
        full_name: user?.full_name,
        email: user?.email,
        phone_number: user?.phone_number,
        profile,
      }
    })
  },

  reviewCoordinatorApplication(applicationId, adminUserId, { verification_status, review_remarks }) {
    const db = loadDb()
    const app = db.coordinator_applications.find((a) => a.application_id === Number(applicationId))
    if (!app) throw demoError('Coordinator application not found.', 404)
    if (!['APPROVED', 'REJECTED'].includes(verification_status)) {
      throw demoError('Invalid verification status.', 400)
    }
    app.verification_status = verification_status
    app.reviewed_by = adminUserId
    app.reviewed_at = nowIso()
    app.review_remarks = review_remarks || null
    recordAudit(
      db,
      adminUserId,
      'coordinator_applications',
      app.application_id,
      `COORDINATOR_${verification_status}`,
      `Coordinator application #${app.application_id} marked ${verification_status}.`,
    )
    saveDb(db)
    return app
  },

  getUsers() {
    const db = loadDb()
    return db.users
  },

  updateUserAccountStatus(targetUserId, adminUserId, account_status) {
    const db = loadDb()
    const user = db.users.find((u) => u.user_id === Number(targetUserId))
    if (!user) throw demoError('User not found.', 404)
    if (user.user_id === adminUserId && account_status !== 'ACTIVE') {
      throw demoError('Cannot deactivate or block your own active admin account.', 422)
    }
    user.account_status = account_status
    user.updated_at = nowIso()
    recordAudit(
      db,
      adminUserId,
      'users',
      user.user_id,
      'UPDATE_ACCOUNT_STATUS',
      `Set user #${user.user_id} account_status to ${account_status}.`,
    )
    saveDb(db)
    return user
  },
}
