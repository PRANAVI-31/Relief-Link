-- ReliefLink MySQL 8.x Schema Reference (matches JPA entities under ddl-auto=validate)
-- Run this ONLY if you do not already have your finalized relief_link dump imported.

CREATE DATABASE IF NOT EXISTS relief_link
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE relief_link;

CREATE TABLE IF NOT EXISTS users (
  user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone_number VARCHAR(15) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('ADMIN', 'COORDINATOR', 'PARTNER', 'VOLUNTEER') NOT NULL,
  account_status ENUM('ACTIVE', 'INACTIVE', 'BLOCKED') DEFAULT 'ACTIVE',
  email_verified TINYINT(1) DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS coordinator_profiles (
  profile_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  phone_number VARCHAR(15),
  organization_name VARCHAR(150),
  designation VARCHAR(100),
  registration_number VARCHAR(100),
  service_area VARCHAR(150),
  document_reference VARCHAR(255),
  CONSTRAINT fk_coord_profile_user FOREIGN KEY (user_id) REFERENCES users (user_id)
);

CREATE TABLE IF NOT EXISTS coordinator_applications (
  application_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  verification_status VARCHAR(20) DEFAULT 'PENDING',
  reviewed_by BIGINT,
  submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  reviewed_at DATETIME,
  review_remarks TEXT,
  CONSTRAINT fk_coord_app_user FOREIGN KEY (user_id) REFERENCES users (user_id),
  CONSTRAINT fk_coord_app_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (user_id)
);

CREATE TABLE IF NOT EXISTS volunteer_profile (
  profile_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  age INT,
  address VARCHAR(255),
  city VARCHAR(100),
  state VARCHAR(100),
  skills TEXT,
  availability VARCHAR(100),
  experience TEXT,
  emergency_contact VARCHAR(15),
  id_proof_type VARCHAR(50),
  id_proof_number VARCHAR(50),
  document_reference VARCHAR(500),
  availability_status VARCHAR(20) NOT NULL DEFAULT 'UNAVAILABLE',
  CONSTRAINT fk_vol_profile_user FOREIGN KEY (user_id) REFERENCES users (user_id)
);

CREATE TABLE IF NOT EXISTS volunteer_applications (
  application_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  verification_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  reviewed_by BIGINT,
  submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  reviewed_at DATETIME,
  review_remarks TEXT,
  CONSTRAINT fk_vol_app_user FOREIGN KEY (user_id) REFERENCES users (user_id),
  CONSTRAINT fk_vol_app_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (user_id)
);

CREATE TABLE IF NOT EXISTS partner_organizations (
  partner_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  application_number VARCHAR(30) NOT NULL UNIQUE,
  organization_name VARCHAR(150) NOT NULL,
  organization_type ENUM('NGO', 'TRUST', 'FOUNDATION', 'OTHER') NOT NULL,
  organization_description TEXT,
  owner_user_id BIGINT NOT NULL UNIQUE,
  contact_person_name VARCHAR(100) NOT NULL,
  contact_email VARCHAR(150) NOT NULL,
  contact_phone VARCHAR(15) NOT NULL,
  website_url VARCHAR(255),
  registration_type VARCHAR(100),
  registration_number VARCHAR(100),
  registration_authority VARCHAR(150),
  registration_date DATE,
  registration_expiry_date DATE,
  service_area VARCHAR(255) NOT NULL,
  address_line VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pincode VARCHAR(10) NOT NULL,
  verification_status VARCHAR(30) DEFAULT 'PENDING',
  submitted_at DATETIME,
  reviewed_by BIGINT,
  reviewed_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_partner_owner FOREIGN KEY (owner_user_id) REFERENCES users (user_id),
  CONSTRAINT fk_partner_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (user_id)
);

CREATE TABLE IF NOT EXISTS partner_documents (
  document_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  partner_id BIGINT NOT NULL,
  document_type ENUM(
    'NGO_REGISTRATION_CERTIFICATE',
    'TRUST_DEED',
    'SOCIETY_REGISTRATION_CERTIFICATE',
    'SECTION_8_COMPANY_CERTIFICATE',
    'TAX_EXEMPTION_CERTIFICATE',
    'AUTHORIZATION_LETTER',
    'OTHER_SUPPORTING_DOCUMENT'
  ) NOT NULL,
  document_name VARCHAR(150) NOT NULL,
  document_number VARCHAR(100),
  issuing_authority VARCHAR(150),
  file_path VARCHAR(500) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  file_size BIGINT NOT NULL,
  uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_partner_doc_org FOREIGN KEY (partner_id) REFERENCES partner_organizations (partner_id)
);

CREATE TABLE IF NOT EXISTS partner_verification_reviews (
  review_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  partner_id BIGINT NOT NULL,
  admin_user_id BIGINT NOT NULL,
  previous_status VARCHAR(30),
  new_status VARCHAR(30) NOT NULL,
  review_action VARCHAR(30) NOT NULL,
  review_remarks TEXT,
  reviewed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_partner_rev_org FOREIGN KEY (partner_id) REFERENCES partner_organizations (partner_id),
  CONSTRAINT fk_partner_rev_admin FOREIGN KEY (admin_user_id) REFERENCES users (user_id)
);

CREATE TABLE IF NOT EXISTS public_need_submissions (
  submission_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  submitter_name VARCHAR(100) NOT NULL,
  contact_number VARCHAR(15) NOT NULL,
  category VARCHAR(100) NOT NULL,
  quantity INT NOT NULL,
  unit VARCHAR(30) NOT NULL,
  urgency VARCHAR(20) DEFAULT 'MEDIUM',
  area VARCHAR(255) NOT NULL,
  people_affected INT,
  description TEXT,
  status VARCHAR(30) DEFAULT 'PENDING',
  reviewed_by BIGINT,
  reviewed_at DATETIME,
  review_remarks TEXT,
  duplicate_of_submission_id BIGINT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pub_sub_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (user_id),
  CONSTRAINT fk_pub_sub_duplicate FOREIGN KEY (duplicate_of_submission_id) REFERENCES public_need_submissions (submission_id)
);

CREATE TABLE IF NOT EXISTS aid_needs (
  need_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  created_by BIGINT NOT NULL,
  verified_by BIGINT,
  category VARCHAR(100) NOT NULL,
  quantity INT NOT NULL,
  unit VARCHAR(30) NOT NULL,
  urgency ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') NOT NULL DEFAULT 'MEDIUM',
  area VARCHAR(255) NOT NULL,
  status ENUM('PENDING', 'VERIFIED', 'FULFILLED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  source_submission_id BIGINT UNIQUE,
  CONSTRAINT fk_need_creator FOREIGN KEY (created_by) REFERENCES users (user_id),
  CONSTRAINT fk_need_verifier FOREIGN KEY (verified_by) REFERENCES users (user_id),
  CONSTRAINT fk_need_source_sub FOREIGN KEY (source_submission_id) REFERENCES public_need_submissions (submission_id)
);

CREATE TABLE IF NOT EXISTS resource_offers (
  offer_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  partner_id BIGINT NOT NULL,
  category VARCHAR(100) NOT NULL,
  available_quantity INT NOT NULL,
  description TEXT,
  unit VARCHAR(30) NOT NULL,
  area VARCHAR(255) NOT NULL,
  availability_start DATE,
  availability_end DATE,
  status ENUM('ACTIVE', 'INACTIVE', 'EXPIRED') NOT NULL DEFAULT 'ACTIVE',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_offer_partner FOREIGN KEY (partner_id) REFERENCES partner_organizations (partner_id)
);

CREATE TABLE IF NOT EXISTS allocations (
  allocation_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  need_id BIGINT NOT NULL,
  offer_id BIGINT NOT NULL,
  created_by BIGINT NOT NULL,
  allocated_quantity INT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_alloc_need FOREIGN KEY (need_id) REFERENCES aid_needs (need_id),
  CONSTRAINT fk_alloc_offer FOREIGN KEY (offer_id) REFERENCES resource_offers (offer_id),
  CONSTRAINT fk_alloc_creator FOREIGN KEY (created_by) REFERENCES users (user_id)
);

CREATE TABLE IF NOT EXISTS dispatch_tasks (
  dispatch_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  allocation_id BIGINT NOT NULL,
  volunteer_id BIGINT NOT NULL,
  planned_at DATETIME,
  accepted_at DATETIME,
  picked_up_at DATETIME,
  delivered_at DATETIME,
  declined_at DATETIME,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  delivery_notes TEXT,
  assigned_quantity INT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_dispatch_alloc FOREIGN KEY (allocation_id) REFERENCES allocations (allocation_id),
  CONSTRAINT fk_dispatch_vol FOREIGN KEY (volunteer_id) REFERENCES volunteer_profile (user_id)
);

CREATE TABLE IF NOT EXISTS delivery_proof (
  proof_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  dispatch_id BIGINT NOT NULL,
  proof_url VARCHAR(2048) NOT NULL,
  submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  verification_status VARCHAR(20) NOT NULL DEFAULT 'pending',
  reviewed_by BIGINT,
  reviewed_at DATETIME,
  reviewer_notes TEXT,
  CONSTRAINT fk_proof_dispatch FOREIGN KEY (dispatch_id) REFERENCES dispatch_tasks (dispatch_id),
  CONSTRAINT fk_proof_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (user_id)
);

CREATE TABLE IF NOT EXISTS audit_events (
  audit_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  actor_id BIGINT NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id BIGINT,
  action VARCHAR(100) NOT NULL,
  description TEXT,
  ip_address VARCHAR(45),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_audit_actor FOREIGN KEY (actor_id) REFERENCES users (user_id)
);
