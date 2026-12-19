USE relief_link;

-- Add ID proof and document reference fields to volunteer_profile (idempotent check via stored proc)
DROP PROCEDURE IF EXISTS migrate_volunteer_verification;
DELIMITER $$
CREATE PROCEDURE migrate_volunteer_verification()
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'relief_link' AND TABLE_NAME = 'volunteer_profile' AND COLUMN_NAME = 'id_proof_type'
  ) THEN
    ALTER TABLE volunteer_profile ADD COLUMN id_proof_type VARCHAR(50) NULL AFTER emergency_contact;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'relief_link' AND TABLE_NAME = 'volunteer_profile' AND COLUMN_NAME = 'id_proof_number'
  ) THEN
    ALTER TABLE volunteer_profile ADD COLUMN id_proof_number VARCHAR(50) NULL AFTER id_proof_type;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'relief_link' AND TABLE_NAME = 'volunteer_profile' AND COLUMN_NAME = 'document_reference'
  ) THEN
    ALTER TABLE volunteer_profile ADD COLUMN document_reference VARCHAR(500) NULL AFTER id_proof_number;
  END IF;
END$$
DELIMITER ;
CALL migrate_volunteer_verification();
DROP PROCEDURE migrate_volunteer_verification;

-- Create volunteer_applications table mirroring coordinator_applications
CREATE TABLE IF NOT EXISTS volunteer_applications (
  application_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  verification_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  reviewed_by BIGINT NULL,
  submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  reviewed_at DATETIME NULL,
  review_remarks TEXT NULL,
  CONSTRAINT fk_vol_app_user FOREIGN KEY (user_id) REFERENCES users (user_id),
  CONSTRAINT fk_vol_app_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (user_id)
);

-- Backfill application rows for existing VOLUNTEER users
INSERT IGNORE INTO volunteer_applications (user_id, verification_status, reviewed_at, review_remarks)
SELECT
  u.user_id,
  CASE u.account_status
    WHEN 'ACTIVE' THEN 'APPROVED'
    WHEN 'BLOCKED' THEN 'REJECTED'
    ELSE 'PENDING'
  END,
  CASE WHEN u.account_status IN ('ACTIVE', 'BLOCKED') THEN NOW() ELSE NULL END,
  'Backfilled from existing volunteer account status'
FROM users u
WHERE u.role = 'VOLUNTEER';
