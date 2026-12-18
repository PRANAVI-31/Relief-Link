-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: relief_link
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `aid_needs`
--

DROP TABLE IF EXISTS `aid_needs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `aid_needs` (
  `need_id` bigint NOT NULL AUTO_INCREMENT,
  `created_by` bigint NOT NULL,
  `verified_by` bigint DEFAULT NULL,
  `category` varchar(100) NOT NULL,
  `quantity` int NOT NULL,
  `unit` varchar(30) NOT NULL,
  `urgency` enum('LOW','MEDIUM','HIGH','CRITICAL') NOT NULL DEFAULT 'MEDIUM',
  `area` varchar(255) NOT NULL,
  `status` enum('PENDING','VERIFIED','FULFILLED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `source_submission_id` bigint DEFAULT NULL,
  PRIMARY KEY (`need_id`),
  UNIQUE KEY `source_submission_id` (`source_submission_id`),
  KEY `fk_need_creator` (`created_by`),
  KEY `fk_need_verifier` (`verified_by`),
  CONSTRAINT `fk_need_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`user_id`),
  CONSTRAINT `fk_need_source_submission` FOREIGN KEY (`source_submission_id`) REFERENCES `public_need_submissions` (`submission_id`),
  CONSTRAINT `fk_need_verifier` FOREIGN KEY (`verified_by`) REFERENCES `users` (`user_id`),
  CONSTRAINT `aid_needs_chk_1` CHECK ((`quantity` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `aid_needs`
--

LOCK TABLES `aid_needs` WRITE;
/*!40000 ALTER TABLE `aid_needs` DISABLE KEYS */;
/*!40000 ALTER TABLE `aid_needs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `allocations`
--

DROP TABLE IF EXISTS `allocations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `allocations` (
  `allocation_id` bigint NOT NULL AUTO_INCREMENT,
  `need_id` bigint NOT NULL,
  `offer_id` bigint NOT NULL,
  `created_by` bigint NOT NULL,
  `allocated_quantity` int NOT NULL,
  `status` enum('pending','approved','allocated','completed','cancelled') NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`allocation_id`),
  KEY `fk_allocation_need` (`need_id`),
  KEY `fk_allocation_offer` (`offer_id`),
  KEY `fk_allocation_creator` (`created_by`),
  CONSTRAINT `fk_allocation_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`user_id`),
  CONSTRAINT `fk_allocation_need` FOREIGN KEY (`need_id`) REFERENCES `aid_needs` (`need_id`),
  CONSTRAINT `fk_allocation_offer` FOREIGN KEY (`offer_id`) REFERENCES `resource_offers` (`offer_id`),
  CONSTRAINT `allocations_chk_1` CHECK ((`allocated_quantity` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `allocations`
--

LOCK TABLES `allocations` WRITE;
/*!40000 ALTER TABLE `allocations` DISABLE KEYS */;
/*!40000 ALTER TABLE `allocations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_events`
--

DROP TABLE IF EXISTS `audit_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_events` (
  `audit_id` bigint NOT NULL AUTO_INCREMENT,
  `actor_id` bigint NOT NULL,
  `entity_type` varchar(100) NOT NULL,
  `entity_id` bigint DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `description` text,
  `ip_address` varchar(45) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`audit_id`),
  KEY `idx_audit_actor` (`actor_id`),
  KEY `idx_audit_created_at` (`created_at`),
  CONSTRAINT `fk_audit_actor` FOREIGN KEY (`actor_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_events`
--

LOCK TABLES `audit_events` WRITE;
/*!40000 ALTER TABLE `audit_events` DISABLE KEYS */;
/*!40000 ALTER TABLE `audit_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `coordinator_applications`
--

DROP TABLE IF EXISTS `coordinator_applications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `coordinator_applications` (
  `application_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `verification_status` enum('PENDING','APPROVED','REJECTED') DEFAULT 'PENDING',
  `reviewed_by` bigint DEFAULT NULL,
  `submitted_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  `review_remarks` text,
  PRIMARY KEY (`application_id`),
  UNIQUE KEY `user_id` (`user_id`),
  KEY `fk_coordinator_app_reviewer` (`reviewed_by`),
  CONSTRAINT `fk_coordinator_app_reviewer` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`user_id`),
  CONSTRAINT `fk_coordinator_app_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `coordinator_applications`
--

LOCK TABLES `coordinator_applications` WRITE;
/*!40000 ALTER TABLE `coordinator_applications` DISABLE KEYS */;
/*!40000 ALTER TABLE `coordinator_applications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `coordinator_profiles`
--

DROP TABLE IF EXISTS `coordinator_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `coordinator_profiles` (
  `profile_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `phone_number` varchar(15) DEFAULT NULL,
  `organization_name` varchar(150) DEFAULT NULL,
  `designation` varchar(100) DEFAULT NULL,
  `registration_number` varchar(100) DEFAULT NULL,
  `service_area` varchar(150) DEFAULT NULL,
  `document_reference` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`profile_id`),
  UNIQUE KEY `user_id` (`user_id`),
  CONSTRAINT `fk_coordinator_profile_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `coordinator_profiles`
--

LOCK TABLES `coordinator_profiles` WRITE;
/*!40000 ALTER TABLE `coordinator_profiles` DISABLE KEYS */;
/*!40000 ALTER TABLE `coordinator_profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `delivery_proof`
--

DROP TABLE IF EXISTS `delivery_proof`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `delivery_proof` (
  `proof_id` bigint NOT NULL AUTO_INCREMENT,
  `dispatch_id` bigint NOT NULL,
  `proof_url` varchar(2048) NOT NULL,
  `submitted_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `verification_status` enum('pending','verified','rejected') NOT NULL DEFAULT 'pending',
  `reviewed_by` bigint DEFAULT NULL,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  `reviewer_notes` text,
  PRIMARY KEY (`proof_id`),
  KEY `fk_proof_dispatch` (`dispatch_id`),
  KEY `fk_proof_reviewer` (`reviewed_by`),
  CONSTRAINT `fk_proof_dispatch` FOREIGN KEY (`dispatch_id`) REFERENCES `dispatch_tasks` (`dispatch_id`),
  CONSTRAINT `fk_proof_reviewer` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `delivery_proof`
--

LOCK TABLES `delivery_proof` WRITE;
/*!40000 ALTER TABLE `delivery_proof` DISABLE KEYS */;
/*!40000 ALTER TABLE `delivery_proof` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dispatch_tasks`
--

DROP TABLE IF EXISTS `dispatch_tasks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dispatch_tasks` (
  `dispatch_id` bigint NOT NULL AUTO_INCREMENT,
  `allocation_id` bigint NOT NULL,
  `volunteer_id` bigint NOT NULL,
  `planned_at` timestamp NULL DEFAULT NULL,
  `accepted_at` timestamp NULL DEFAULT NULL,
  `picked_up_at` timestamp NULL DEFAULT NULL,
  `delivered_at` timestamp NULL DEFAULT NULL,
  `status` enum('pending','accepted','declined','picked_up','delivered','cancelled') DEFAULT 'pending',
  `delivery_notes` text,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `assigned_quantity` int NOT NULL,
  `declined_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`dispatch_id`),
  KEY `fk_dispatch_allocation` (`allocation_id`),
  KEY `fk_dispatch_volunteer_profile` (`volunteer_id`),
  CONSTRAINT `fk_dispatch_allocation` FOREIGN KEY (`allocation_id`) REFERENCES `allocations` (`allocation_id`),
  CONSTRAINT `fk_dispatch_volunteer_profile` FOREIGN KEY (`volunteer_id`) REFERENCES `volunteer_profile` (`user_id`),
  CONSTRAINT `chk_dispatch_quantity` CHECK ((`assigned_quantity` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dispatch_tasks`
--

LOCK TABLES `dispatch_tasks` WRITE;
/*!40000 ALTER TABLE `dispatch_tasks` DISABLE KEYS */;
/*!40000 ALTER TABLE `dispatch_tasks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `partner_documents`
--

DROP TABLE IF EXISTS `partner_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `partner_documents` (
  `document_id` bigint NOT NULL AUTO_INCREMENT,
  `partner_id` bigint NOT NULL,
  `document_type` enum('NGO_REGISTRATION_CERTIFICATE','TRUST_DEED','SOCIETY_REGISTRATION_CERTIFICATE','SECTION_8_COMPANY_CERTIFICATE','TAX_EXEMPTION_CERTIFICATE','AUTHORIZATION_LETTER','OTHER_SUPPORTING_DOCUMENT') NOT NULL,
  `document_name` varchar(150) NOT NULL,
  `document_number` varchar(100) DEFAULT NULL,
  `issuing_authority` varchar(150) DEFAULT NULL,
  `file_path` varchar(500) NOT NULL,
  `mime_type` varchar(100) NOT NULL,
  `file_size` bigint NOT NULL,
  `uploaded_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`document_id`),
  KEY `fk_document_partner` (`partner_id`),
  CONSTRAINT `fk_document_partner` FOREIGN KEY (`partner_id`) REFERENCES `partner_organizations` (`partner_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `partner_documents`
--

LOCK TABLES `partner_documents` WRITE;
/*!40000 ALTER TABLE `partner_documents` DISABLE KEYS */;
/*!40000 ALTER TABLE `partner_documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `partner_organizations`
--

DROP TABLE IF EXISTS `partner_organizations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `partner_organizations` (
  `partner_id` bigint NOT NULL AUTO_INCREMENT,
  `application_number` varchar(30) NOT NULL,
  `organization_name` varchar(150) NOT NULL,
  `organization_type` enum('NGO','TRUST','FOUNDATION','OTHER') NOT NULL,
  `organization_description` text,
  `owner_user_id` bigint NOT NULL,
  `contact_person_name` varchar(100) NOT NULL,
  `contact_email` varchar(150) NOT NULL,
  `contact_phone` varchar(15) NOT NULL,
  `website_url` varchar(255) DEFAULT NULL,
  `registration_type` varchar(100) DEFAULT NULL,
  `registration_number` varchar(100) DEFAULT NULL,
  `registration_authority` varchar(150) DEFAULT NULL,
  `registration_date` date DEFAULT NULL,
  `registration_expiry_date` date DEFAULT NULL,
  `service_area` varchar(255) NOT NULL,
  `address_line` varchar(255) NOT NULL,
  `city` varchar(100) NOT NULL,
  `state` varchar(100) NOT NULL,
  `pincode` varchar(10) NOT NULL,
  `verification_status` enum('PENDING','VERIFIED','REJECTED','NEEDS_CORRECTION') DEFAULT 'PENDING',
  `submitted_at` timestamp NULL DEFAULT NULL,
  `reviewed_by` bigint DEFAULT NULL,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`partner_id`),
  UNIQUE KEY `application_number` (`application_number`),
  UNIQUE KEY `owner_user_id` (`owner_user_id`),
  KEY `fk_partner_reviewer` (`reviewed_by`),
  CONSTRAINT `fk_partner_owner` FOREIGN KEY (`owner_user_id`) REFERENCES `users` (`user_id`),
  CONSTRAINT `fk_partner_reviewer` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `partner_organizations`
--

LOCK TABLES `partner_organizations` WRITE;
/*!40000 ALTER TABLE `partner_organizations` DISABLE KEYS */;
/*!40000 ALTER TABLE `partner_organizations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `partner_verification_reviews`
--

DROP TABLE IF EXISTS `partner_verification_reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `partner_verification_reviews` (
  `review_id` bigint NOT NULL AUTO_INCREMENT,
  `partner_id` bigint NOT NULL,
  `admin_user_id` bigint NOT NULL,
  `previous_status` enum('PENDING','VERIFIED','REJECTED','NEEDS_CORRECTION') DEFAULT NULL,
  `new_status` enum('PENDING','VERIFIED','REJECTED','NEEDS_CORRECTION') NOT NULL,
  `review_action` enum('APPROVE','REJECT','REQUEST_CORRECTION') NOT NULL,
  `review_remarks` text,
  `reviewed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`review_id`),
  KEY `fk_review_partner` (`partner_id`),
  KEY `fk_review_admin` (`admin_user_id`),
  CONSTRAINT `fk_review_admin` FOREIGN KEY (`admin_user_id`) REFERENCES `users` (`user_id`),
  CONSTRAINT `fk_review_partner` FOREIGN KEY (`partner_id`) REFERENCES `partner_organizations` (`partner_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `partner_verification_reviews`
--

LOCK TABLES `partner_verification_reviews` WRITE;
/*!40000 ALTER TABLE `partner_verification_reviews` DISABLE KEYS */;
/*!40000 ALTER TABLE `partner_verification_reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `public_need_submissions`
--

DROP TABLE IF EXISTS `public_need_submissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `public_need_submissions` (
  `submission_id` bigint NOT NULL AUTO_INCREMENT,
  `submitter_name` varchar(100) NOT NULL,
  `contact_number` varchar(15) NOT NULL,
  `category` varchar(100) NOT NULL,
  `quantity` int NOT NULL,
  `unit` varchar(30) NOT NULL,
  `urgency` enum('LOW','MEDIUM','HIGH','CRITICAL') DEFAULT 'MEDIUM',
  `area` varchar(255) NOT NULL,
  `people_affected` int DEFAULT NULL,
  `description` text,
  `status` enum('PENDING','APPROVED','REJECTED','NEEDS_CLARIFICATION','DUPLICATE') DEFAULT 'PENDING',
  `reviewed_by` bigint DEFAULT NULL,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  `review_remarks` text,
  `duplicate_of_submission_id` bigint DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`submission_id`),
  KEY `fk_submission_reviewer` (`reviewed_by`),
  KEY `fk_duplicate_submission` (`duplicate_of_submission_id`),
  CONSTRAINT `fk_duplicate_submission` FOREIGN KEY (`duplicate_of_submission_id`) REFERENCES `public_need_submissions` (`submission_id`),
  CONSTRAINT `fk_submission_reviewer` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`user_id`),
  CONSTRAINT `public_need_submissions_chk_1` CHECK ((`quantity` > 0)),
  CONSTRAINT `public_need_submissions_chk_2` CHECK (((`people_affected` is null) or (`people_affected` > 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `public_need_submissions`
--

LOCK TABLES `public_need_submissions` WRITE;
/*!40000 ALTER TABLE `public_need_submissions` DISABLE KEYS */;
/*!40000 ALTER TABLE `public_need_submissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `resource_offers`
--

DROP TABLE IF EXISTS `resource_offers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `resource_offers` (
  `offer_id` bigint NOT NULL AUTO_INCREMENT,
  `partner_id` bigint NOT NULL,
  `category` varchar(100) NOT NULL,
  `available_quantity` int NOT NULL,
  `description` text,
  `unit` varchar(30) NOT NULL,
  `area` varchar(255) NOT NULL,
  `availability_start` date DEFAULT NULL,
  `availability_end` date DEFAULT NULL,
  `status` enum('ACTIVE','INACTIVE','EXPIRED') NOT NULL DEFAULT 'ACTIVE',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`offer_id`),
  KEY `fk_offer_partner` (`partner_id`),
  CONSTRAINT `fk_offer_partner` FOREIGN KEY (`partner_id`) REFERENCES `partner_organizations` (`partner_id`),
  CONSTRAINT `resource_offers_chk_1` CHECK ((`available_quantity` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `resource_offers`
--

LOCK TABLES `resource_offers` WRITE;
/*!40000 ALTER TABLE `resource_offers` DISABLE KEYS */;
/*!40000 ALTER TABLE `resource_offers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` bigint NOT NULL AUTO_INCREMENT,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone_number` varchar(15) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('ADMIN','PARTNER','COORDINATOR','VOLUNTEER') NOT NULL,
  `account_status` enum('ACTIVE','INACTIVE','BLOCKED') DEFAULT 'ACTIVE',
  `email_verified` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `volunteer_profile`
--

DROP TABLE IF EXISTS `volunteer_profile`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `volunteer_profile` (
  `profile_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `age` int DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `skills` text,
  `availability` varchar(100) DEFAULT NULL,
  `experience` text,
  `emergency_contact` varchar(15) DEFAULT NULL,
  `availability_status` enum('AVAILABLE','UNAVAILABLE') NOT NULL DEFAULT 'UNAVAILABLE',
  PRIMARY KEY (`profile_id`),
  UNIQUE KEY `user_id` (`user_id`),
  CONSTRAINT `fk_volunteer_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `volunteer_profile`
--

LOCK TABLES `volunteer_profile` WRITE;
/*!40000 ALTER TABLE `volunteer_profile` DISABLE KEYS */;
/*!40000 ALTER TABLE `volunteer_profile` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-18 11:25:16
