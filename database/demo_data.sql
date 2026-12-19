USE relief_link;

-- 1. Demo Users (password: RL-PS6xXRZcdKBK)
INSERT IGNORE INTO users (full_name, email, phone_number, password_hash, role, account_status, email_verified)
VALUES
  ('System Admin', 'admin@relieflink.org', '9000000001', '$2a$10$4DQ7YXGW7spuU0dsNiCxouGRLNGKvV0ePgIRhp2pJUBJTsB7h91kG', 'ADMIN', 'ACTIVE', 1),
  ('Asha Coordinator', 'coordinator@relieflink.org', '9000000002', '$2a$10$4DQ7YXGW7spuU0dsNiCxouGRLNGKvV0ePgIRhp2pJUBJTsB7h91kG', 'COORDINATOR', 'ACTIVE', 1),
  ('Helping Hands NGO', 'partner@relieflink.org', '9000000003', '$2a$10$4DQ7YXGW7spuU0dsNiCxouGRLNGKvV0ePgIRhp2pJUBJTsB7h91kG', 'PARTNER', 'ACTIVE', 1),
  ('Seva Relief Trust', 'seva.partner@relieflink.org', '9000000005', '$2a$10$4DQ7YXGW7spuU0dsNiCxouGRLNGKvV0ePgIRhp2pJUBJTsB7h91kG', 'PARTNER', 'ACTIVE', 1),
  ('Rahul Volunteer', 'volunteer@relieflink.org', '9000000004', '$2a$10$4DQ7YXGW7spuU0dsNiCxouGRLNGKvV0ePgIRhp2pJUBJTsB7h91kG', 'VOLUNTEER', 'ACTIVE', 1);

-- 2. Coordinator & Volunteer Profiles
INSERT IGNORE INTO coordinator_profiles (user_id, phone_number, organization_name, designation, service_area)
SELECT user_id, '9000000002', 'ReliefLink Field Ops', 'Lead Coordinator', 'Central District'
FROM users WHERE email = 'coordinator@relieflink.org';

INSERT IGNORE INTO volunteer_profile (user_id, age, city, state, skills, availability, emergency_contact, availability_status)
SELECT user_id, 26, 'Hyderabad', 'Telangana', 'Driving, First Aid, Logistics', 'Weekdays & Weekends', '9000000099', 'AVAILABLE'
FROM users WHERE email = 'volunteer@relieflink.org';

-- 3. Partner Organizations (1 VERIFIED, 1 PENDING for admin review)
INSERT IGNORE INTO partner_organizations (
  application_number, organization_name, organization_type, organization_description,
  owner_user_id, contact_person_name, contact_email, contact_phone,
  service_area, address_line, city, state, pincode,
  verification_status, submitted_at, reviewed_by, reviewed_at
)
SELECT
  'RLP-2026-DEMO0001', 'Helping Hands NGO', 'NGO', 'Community relief partner distributing water and dry rations',
  u.user_id, 'Meera Nair', 'partner@relieflink.org', '9000000003',
  'Central District', '12 Relief Ave', 'Hyderabad', 'Telangana', '500001',
  'VERIFIED', NOW(), a.user_id, NOW()
FROM users u JOIN users a ON a.email = 'admin@relieflink.org'
WHERE u.email = 'partner@relieflink.org';

INSERT IGNORE INTO partner_organizations (
  application_number, organization_name, organization_type, organization_description,
  owner_user_id, contact_person_name, contact_email, contact_phone,
  service_area, address_line, city, state, pincode,
  verification_status, submitted_at
)
SELECT
  'RLP-2026-DEMO0002', 'Seva Relief Trust', 'TRUST', 'Volunteer trust providing blankets and shelter kits',
  u.user_id, 'Vikram Rao', 'seva.partner@relieflink.org', '9000000005',
  'East Ward', '44 Station Road', 'Vijayawada', 'Andhra Pradesh', '520001',
  'PENDING', NOW()
FROM users u WHERE u.email = 'seva.partner@relieflink.org';

-- 4. Resource Offers (2 ACTIVE offers from verified partner)
INSERT INTO resource_offers (partner_id, category, available_quantity, description, unit, area, availability_start, availability_end, status)
SELECT partner_id, 'Drinking Water', 200, 'Sealed 20L water cans ready for pickup', 'cans', 'Zone A - Central', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 14 DAY), 'ACTIVE'
FROM partner_organizations WHERE application_number = 'RLP-2026-DEMO0001'
  AND NOT EXISTS (SELECT 1 FROM resource_offers WHERE description = 'Sealed 20L water cans ready for pickup');

INSERT INTO resource_offers (partner_id, category, available_quantity, description, unit, area, availability_start, availability_end, status)
SELECT partner_id, 'Food Kits', 100, 'Dry ration kits (rice, dal, oil for 1 week)', 'packs', 'Zone B - North', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 21 DAY), 'ACTIVE'
FROM partner_organizations WHERE application_number = 'RLP-2026-DEMO0001'
  AND NOT EXISTS (SELECT 1 FROM resource_offers WHERE description = 'Dry ration kits (rice, dal, oil for 1 week)');

-- 5. Aid Needs (2 VERIFIED, 1 PENDING)
INSERT INTO aid_needs (created_by, verified_by, category, quantity, unit, urgency, area, status)
SELECT c.user_id, c.user_id, 'Drinking Water', 100, 'cans', 'HIGH', 'Zone A - Central', 'VERIFIED'
FROM users c WHERE c.email = 'coordinator@relieflink.org'
  AND NOT EXISTS (SELECT 1 FROM aid_needs WHERE area = 'Zone A - Central' AND category = 'Drinking Water');

INSERT INTO aid_needs (created_by, verified_by, category, quantity, unit, urgency, area, status)
SELECT c.user_id, c.user_id, 'Food Kits', 60, 'packs', 'CRITICAL', 'Zone B - North', 'VERIFIED'
FROM users c WHERE c.email = 'coordinator@relieflink.org'
  AND NOT EXISTS (SELECT 1 FROM aid_needs WHERE area = 'Zone B - North' AND category = 'Food Kits');

INSERT INTO aid_needs (created_by, verified_by, category, quantity, unit, urgency, area, status)
SELECT c.user_id, NULL, 'Blankets', 40, 'pieces', 'MEDIUM', 'Zone C - East', 'PENDING'
FROM users c WHERE c.email = 'coordinator@relieflink.org'
  AND NOT EXISTS (SELECT 1 FROM aid_needs WHERE area = 'Zone C - East' AND category = 'Blankets');

-- 6. Public Need Submissions (2 in intake queue)
INSERT INTO public_need_submissions (submitter_name, contact_number, category, quantity, unit, urgency, area, people_affected, description, status)
SELECT 'Kiran Sharma', '9848011223', 'Drinking Water', 30, 'cans', 'HIGH', 'Zone D - South', 45, 'Community center water tank needs refill', 'PENDING'
WHERE NOT EXISTS (SELECT 1 FROM public_need_submissions WHERE submitter_name = 'Kiran Sharma' AND area = 'Zone D - South');

INSERT INTO public_need_submissions (submitter_name, contact_number, category, quantity, unit, urgency, area, people_affected, description, status)
SELECT 'Lakshmi Devi', '9848044556', 'Blankets', 25, 'pieces', 'MEDIUM', 'Zone C - East', 30, 'Night shelter requesting warm blankets', 'PENDING'
WHERE NOT EXISTS (SELECT 1 FROM public_need_submissions WHERE submitter_name = 'Lakshmi Devi' AND area = 'Zone C - East');

-- 7. Allocation (60 cans of Drinking Water from Helping Hands -> Zone A need)
INSERT INTO allocations (need_id, offer_id, created_by, allocated_quantity, status)
SELECT n.need_id, o.offer_id, c.user_id, 60, 'allocated'
FROM aid_needs n
JOIN resource_offers o ON o.category = 'Drinking Water' AND o.description = 'Sealed 20L water cans ready for pickup'
JOIN users c ON c.email = 'coordinator@relieflink.org'
WHERE n.area = 'Zone A - Central' AND n.category = 'Drinking Water'
  AND NOT EXISTS (SELECT 1 FROM allocations WHERE need_id = n.need_id AND offer_id = o.offer_id);

-- 8. Dispatch Tasks (1 accepted ready for pickup, 1 delivered with pending proof for coordinator review)
INSERT INTO dispatch_tasks (allocation_id, volunteer_id, planned_at, accepted_at, status, delivery_notes, assigned_quantity)
SELECT a.allocation_id, v.user_id, DATE_ADD(NOW(), INTERVAL 12 HOUR), NOW(), 'accepted', 'Demo pickup: 30 water cans to Zone A center', 30
FROM allocations a
JOIN aid_needs n ON n.need_id = a.need_id AND n.area = 'Zone A - Central'
JOIN users v ON v.email = 'volunteer@relieflink.org'
WHERE NOT EXISTS (SELECT 1 FROM dispatch_tasks WHERE delivery_notes = 'Demo pickup: 30 water cans to Zone A center');

INSERT INTO dispatch_tasks (allocation_id, volunteer_id, planned_at, accepted_at, picked_up_at, delivered_at, status, delivery_notes, assigned_quantity)
SELECT a.allocation_id, v.user_id, DATE_ADD(NOW(), INTERVAL -2 HOUR), NOW(), NOW(), NOW(), 'delivered', 'Demo delivery: 30 water cans handed to ward office', 30
FROM allocations a
JOIN aid_needs n ON n.need_id = a.need_id AND n.area = 'Zone A - Central'
JOIN users v ON v.email = 'volunteer@relieflink.org'
WHERE NOT EXISTS (SELECT 1 FROM dispatch_tasks WHERE delivery_notes = 'Demo delivery: 30 water cans handed to ward office');

-- 9. Delivery Proof (pending review by coordinator)
INSERT INTO delivery_proof (dispatch_id, proof_url, verification_status, reviewer_notes)
SELECT d.dispatch_id, 'ACK-2026-DEMO-001', 'pending', 'Signed receipt collected at Zone A center'
FROM dispatch_tasks d
WHERE d.delivery_notes = 'Demo delivery: 30 water cans handed to ward office'
  AND NOT EXISTS (SELECT 1 FROM delivery_proof WHERE dispatch_id = d.dispatch_id);
