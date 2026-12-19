-- ReliefLink Representative Seed Data (manual import after relief_link schema dump)
-- BCrypt hash (cost 10) generated & verified with Spring Security BCryptPasswordEncoder.
-- Change demo passwords before any shared/production deployment.

USE relief_link;

INSERT INTO users (full_name, email, phone_number, password_hash, role, account_status, email_verified)
VALUES
  ('System Admin', 'admin@relieflink.org', '9000000001', '$2a$10$4DQ7YXGW7spuU0dsNiCxouGRLNGKvV0ePgIRhp2pJUBJTsB7h91kG', 'ADMIN', 'ACTIVE', 1),
  ('Asha Coordinator', 'coordinator@relieflink.org', '9000000002', '$2a$10$4DQ7YXGW7spuU0dsNiCxouGRLNGKvV0ePgIRhp2pJUBJTsB7h91kG', 'COORDINATOR', 'ACTIVE', 1),
  ('Helping Hands NGO', 'partner@relieflink.org', '9000000003', '$2a$10$4DQ7YXGW7spuU0dsNiCxouGRLNGKvV0ePgIRhp2pJUBJTsB7h91kG', 'PARTNER', 'ACTIVE', 1),
  ('Rahul Volunteer', 'volunteer@relieflink.org', '9000000004', '$2a$10$4DQ7YXGW7spuU0dsNiCxouGRLNGKvV0ePgIRhp2pJUBJTsB7h91kG', 'VOLUNTEER', 'ACTIVE', 1);

-- Reference profiles (update user_id values if auto_increment IDs differ)
INSERT INTO coordinator_profiles (user_id, phone_number, organization_name, designation, service_area)
SELECT user_id, '9000000002', 'ReliefLink Field Ops', 'Lead Coordinator', 'Central District'
FROM users WHERE email = 'coordinator@relieflink.org';

INSERT INTO volunteer_profile (user_id, age, city, state, skills, availability, emergency_contact, availability_status)
SELECT user_id, 26, 'Hyderabad', 'Telangana', 'Driving, First Aid, Logistics', 'Weekdays & Weekends', '9000000099', 'AVAILABLE'
FROM users WHERE email = 'volunteer@relieflink.org';

INSERT INTO partner_organizations (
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

INSERT INTO resource_offers (partner_id, category, available_quantity, description, unit, area, availability_start, availability_end, status)
SELECT partner_id, 'Drinking Water', 200, 'Sealed 20L water cans', 'cans', 'Zone A - Central', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 14 DAY), 'ACTIVE'
FROM partner_organizations WHERE application_number = 'RLP-2026-DEMO0001';

INSERT INTO aid_needs (created_by, verified_by, category, quantity, unit, urgency, area, status)
SELECT c.user_id, c.user_id, 'Drinking Water', 100, 'cans', 'HIGH', 'Zone A - Central', 'VERIFIED'
FROM users c WHERE c.email = 'coordinator@relieflink.org';
