-- ============================================================================
-- Growhys Innovations Private Limited - MySQL Database Schema
-- Engine: InnoDB | Charset: utf8mb4 | Raw SQL (No ORM)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `growhys_db`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE `growhys_db`;

-- 1. Admin Users & RBAC
CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('super_admin', 'content_manager', 'hr_manager', 'career_manager', 'enquiry_manager') NOT NULL DEFAULT 'content_manager',
  `permissions` JSON NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `last_login_at` DATETIME NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_admin_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Site Settings (Key-Value JSON store for Corporate Info, Contact, SEO, Footer)
CREATE TABLE IF NOT EXISTS `site_settings` (
  `setting_key` VARCHAR(120) NOT NULL,
  `setting_value` LONGTEXT NULL,
  `category` VARCHAR(60) NOT NULL DEFAULT 'general',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`),
  KEY `idx_settings_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. CMS Page Sections (Homepage, About, Banners, Why Growhys, Approach, etc.)
CREATE TABLE IF NOT EXISTS `page_sections` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `page_slug` VARCHAR(80) NOT NULL,
  `section_key` VARCHAR(100) NOT NULL,
  `title` VARCHAR(255) NULL,
  `subtitle` TEXT NULL,
  `body` LONGTEXT NULL,
  `media_url` VARCHAR(500) NULL,
  `cta_label` VARCHAR(120) NULL,
  `cta_href` VARCHAR(500) NULL,
  `extra_json` JSON NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_page_section` (`page_slug`, `section_key`),
  KEY `idx_page_slug_order` (`page_slug`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Operating Brands (Hyskilled, Compare Degree, future brands)
CREATE TABLE IF NOT EXISTS `brands` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(100) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `tagline` VARCHAR(255) NULL,
  `category` VARCHAR(150) NULL,
  `short_description` TEXT NULL,
  `full_description` LONGTEXT NULL,
  `features_json` JSON NULL,
  `logo_url` VARCHAR(500) NULL,
  `banner_url` VARCHAR(500) NULL,
  `accent_color` VARCHAR(32) NOT NULL DEFAULT '#0052FF',
  `secondary_color` VARCHAR(32) NOT NULL DEFAULT '#7C3AED',
  `website_url` VARCHAR(500) NULL,
  `cta_label` VARCHAR(120) NOT NULL DEFAULT 'Explore Brand',
  `status` ENUM('active', 'inactive', 'coming_soon') NOT NULL DEFAULT 'active',
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_brands_slug` (`slug`),
  KEY `idx_brands_status_order` (`status`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Business Verticals
CREATE TABLE IF NOT EXISTS `business_verticals` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(120) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `short_description` TEXT NOT NULL,
  `full_description` LONGTEXT NULL,
  `highlights_json` JSON NULL,
  `icon_name` VARCHAR(60) NOT NULL DEFAULT 'Layers',
  `accent_color` VARCHAR(32) NOT NULL DEFAULT '#0052FF',
  `image_url` VARCHAR(500) NULL,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 1,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_verticals_slug` (`slug`),
  KEY `idx_verticals_order` (`is_published`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Impact Metrics (Admin-verified ONLY — never invented)
CREATE TABLE IF NOT EXISTS `impact_metrics` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `metric_key` VARCHAR(80) NOT NULL,
  `label` VARCHAR(150) NOT NULL,
  `value_number` INT NULL,
  `suffix` VARCHAR(20) NULL DEFAULT '+',
  `description` VARCHAR(255) NULL,
  `is_verified` TINYINT(1) NOT NULL DEFAULT 0,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_impact_key` (`metric_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Leadership Profiles
CREATE TABLE IF NOT EXISTS `leadership` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(150) NOT NULL,
  `designation` VARCHAR(150) NOT NULL,
  `photo_url` VARCHAR(500) NULL,
  `short_bio` TEXT NULL,
  `philosophy` TEXT NULL,
  `linkedin_url` VARCHAR(500) NULL,
  `email` VARCHAR(191) NULL,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Jobs & Internships
CREATE TABLE IF NOT EXISTS `job_listings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(160) NOT NULL,
  `listing_type` ENUM('job', 'internship') NOT NULL DEFAULT 'job',
  `title` VARCHAR(200) NOT NULL,
  `department` VARCHAR(120) NOT NULL,
  `employment_type` VARCHAR(80) NOT NULL DEFAULT 'Full-Time',
  `location` VARCHAR(150) NOT NULL,
  `work_mode` ENUM('On-site', 'Hybrid', 'Remote') NOT NULL DEFAULT 'On-site',
  `experience_required` VARCHAR(120) NULL,
  `stipend_or_ctc` VARCHAR(120) NULL,
  `description` LONGTEXT NOT NULL,
  `responsibilities` LONGTEXT NULL,
  `required_skills` LONGTEXT NULL,
  `qualifications` LONGTEXT NULL,
  `openings_count` INT UNSIGNED NOT NULL DEFAULT 1,
  `deadline` DATE NULL,
  `status` ENUM('active', 'inactive', 'archived') NOT NULL DEFAULT 'active',
  `created_by` INT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_jobs_slug` (`slug`),
  KEY `idx_jobs_type_status` (`listing_type`, `status`),
  CONSTRAINT `fk_jobs_created_by` FOREIGN KEY (`created_by`) REFERENCES `admin_users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Career Applications
CREATE TABLE IF NOT EXISTS `career_applications` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `reference_number` VARCHAR(40) NOT NULL,
  `job_id` INT UNSIGNED NULL,
  `role_applied` VARCHAR(200) NOT NULL,
  `listing_type` ENUM('job', 'internship') NOT NULL DEFAULT 'job',
  `full_name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `mobile` VARCHAR(30) NOT NULL,
  `city` VARCHAR(120) NOT NULL,
  `qualification` VARCHAR(150) NOT NULL,
  `college_university` VARCHAR(200) NULL,
  `current_year_of_study` VARCHAR(60) NULL,
  `relevant_experience` VARCHAR(255) NULL,
  `skills` TEXT NULL,
  `linkedin_url` VARCHAR(500) NULL,
  `portfolio_url` VARCHAR(500) NULL,
  `resume_key` VARCHAR(500) NULL,
  `resume_filename` VARCHAR(255) NULL,
  `resume_storage` ENUM('r2', 'local') NOT NULL DEFAULT 'local',
  `cover_letter` LONGTEXT NULL,
  `consent_accepted` TINYINT(1) NOT NULL DEFAULT 1,
  `status` ENUM('New Application', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected', 'On Hold') NOT NULL DEFAULT 'New Application',
  `internal_remarks` LONGTEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_app_ref` (`reference_number`),
  KEY `idx_app_status` (`status`),
  KEY `idx_app_job` (`job_id`),
  CONSTRAINT `fk_applications_job` FOREIGN KEY (`job_id`) REFERENCES `job_listings` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Website Enquiries
CREATE TABLE IF NOT EXISTS `enquiries` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `reference_number` VARCHAR(40) NOT NULL,
  `category` ENUM('General Enquiry', 'Business Enquiry', 'University Partnership', 'Student Enquiry', 'Career Enquiry') NOT NULL DEFAULT 'General Enquiry',
  `full_name` VARCHAR(150) NOT NULL,
  `organization` VARCHAR(200) NULL,
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `subject` VARCHAR(255) NULL,
  `message` LONGTEXT NOT NULL,
  `source_page` VARCHAR(120) NULL DEFAULT 'contact',
  `status` ENUM('New', 'In Progress', 'Contacted', 'Resolved', 'Archived') NOT NULL DEFAULT 'New',
  `internal_notes` LONGTEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_enquiry_ref` (`reference_number`),
  KEY `idx_enquiry_cat_status` (`category`, `status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Media Library (R2 / Local asset tracker)
CREATE TABLE IF NOT EXISTS `media_assets` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `file_key` VARCHAR(500) NOT NULL,
  `file_url` VARCHAR(500) NOT NULL,
  `original_name` VARCHAR(255) NOT NULL,
  `mime_type` VARCHAR(120) NOT NULL,
  `file_size` INT UNSIGNED NOT NULL DEFAULT 0,
  `storage_provider` ENUM('r2', 'local') NOT NULL DEFAULT 'local',
  `uploaded_by` INT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_media_user` FOREIGN KEY (`uploaded_by`) REFERENCES `admin_users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
