-- ============================================================================
-- Growhys Innovations Private Limited — Internal HR & Finance Portal Schema
-- Engine: InnoDB | Charset: utf8mb4 | Raw MySQL (NO ORM)
-- Legal Employer: Growhys Innovations Private Limited (CIN: U85220UP2025PTC228032)
-- Operating Brands: growhys_corporate | hyskilled | compare_degree
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `growhys_db`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE `growhys_db`;

-- 1. Portal Users (Strictly internal — NO public signup)
CREATE TABLE IF NOT EXISTS `portal_users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(150) NOT NULL,
  `username` VARCHAR(80) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('super_admin', 'hr_manager', 'finance_manager') NOT NULL DEFAULT 'hr_manager',
  `permissions` JSON NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `last_login_at` DATETIME NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_portal_users_email` (`email`),
  UNIQUE KEY `uq_portal_users_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Portal Login History
CREATE TABLE IF NOT EXISTS `portal_login_history` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `email_attempted` VARCHAR(191) NOT NULL,
  `status` ENUM('success', 'failed') NOT NULL,
  `ip_address` VARCHAR(64) NULL,
  `user_agent` VARCHAR(255) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_login_user` (`user_id`),
  CONSTRAINT `fk_portal_login_user` FOREIGN KEY (`user_id`) REFERENCES `portal_users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Portal Audit Logs
CREATE TABLE IF NOT EXISTS `portal_audit_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `user_name` VARCHAR(150) NULL,
  `user_role` VARCHAR(40) NULL,
  `action` VARCHAR(80) NOT NULL,
  `module` VARCHAR(80) NOT NULL,
  `entity_type` VARCHAR(80) NULL,
  `entity_id` VARCHAR(80) NULL,
  `details` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_audit_module` (`module`),
  KEY `idx_audit_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Centralized Employee Database
CREATE TABLE IF NOT EXISTS `portal_employees` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `employee_code` VARCHAR(40) NOT NULL,
  `full_name` VARCHAR(150) NOT NULL,
  `parent_name` VARCHAR(150) NULL,
  `date_of_birth` DATE NULL,
  `gender` VARCHAR(30) NULL,
  `personal_email` VARCHAR(191) NULL,
  `official_email` VARCHAR(191) NULL,
  `mobile` VARCHAR(30) NOT NULL,
  `emergency_contact` VARCHAR(100) NULL,
  `current_address` TEXT NULL,
  `permanent_address` TEXT NULL,
  `company_name` VARCHAR(200) NOT NULL DEFAULT 'Growhys Innovations Private Limited',
  `assigned_brand` ENUM('Growhys Innovations', 'Hyskilled', 'Compare Degree') NOT NULL DEFAULT 'Growhys Innovations',
  `office_location` VARCHAR(150) NOT NULL DEFAULT 'Noida, Sector 75, Uttar Pradesh',
  `department` VARCHAR(120) NOT NULL,
  `job_position` VARCHAR(150) NOT NULL,
  `designation` VARCHAR(150) NOT NULL,
  `employment_type` ENUM('Full Time', 'Part Time', 'Internship', 'Contract') NOT NULL DEFAULT 'Full Time',
  `reporting_manager` VARCHAR(150) NULL,
  `date_of_joining` DATE NOT NULL,
  `probation_period` VARCHAR(80) NULL DEFAULT '3 Months',
  `employment_status` ENUM('Active', 'On Probation', 'On Notice Period', 'Relieved', 'Terminated') NOT NULL DEFAULT 'Active',
  `work_mode` ENUM('Office', 'Hybrid', 'Remote') NOT NULL DEFAULT 'Office',
  `resignation_date` DATE NULL,
  `last_working_date` DATE NULL,
  -- Salary structure
  `monthly_gross` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `basic_salary` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `hra` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `special_allowance` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `other_allowances` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `incentives` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `pf_deduction` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `esi_deduction` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `professional_tax` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `tds_deduction` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `other_deductions` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `net_salary` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `payment_mode` VARCHAR(60) NULL DEFAULT 'Bank Transfer',
  `bank_account_no` VARCHAR(60) NULL,
  `bank_ifsc` VARCHAR(30) NULL,
  `pan_number` VARCHAR(20) NULL,
  `uan_number` VARCHAR(30) NULL,
  `effective_salary_date` DATE NULL,
  `is_archived` TINYINT(1) NOT NULL DEFAULT 0,
  `created_by` INT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_employee_code` (`employee_code`),
  KEY `idx_emp_brand_dept` (`assigned_brand`, `department`),
  KEY `idx_emp_status` (`employment_status`, `is_archived`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Employee Brand Transfer History
CREATE TABLE IF NOT EXISTS `portal_brand_transfers` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `employee_id` INT UNSIGNED NOT NULL,
  `from_brand` VARCHAR(100) NOT NULL,
  `to_brand` VARCHAR(100) NOT NULL,
  `effective_date` DATE NOT NULL,
  `reason` VARCHAR(255) NULL,
  `transferred_by` INT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_transfer_emp` FOREIGN KEY (`employee_id`) REFERENCES `portal_employees` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. HR Generated Documents (LOI, Offer, Appointment, Experience, Relieving, Other)
CREATE TABLE IF NOT EXISTS `portal_hr_documents` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `document_number` VARCHAR(60) NOT NULL,
  `employee_id` INT UNSIGNED NOT NULL,
  `document_type` ENUM(
    'Letter of Intent',
    'Offer Letter',
    'Appointment Letter',
    'Experience Letter',
    'Relieving Letter',
    'Internship Offer Letter',
    'Internship Completion Certificate',
    'Internship Experience Letter',
    'Salary Revision Letter',
    'Promotion Letter',
    'Warning Letter',
    'Show Cause Notice',
    'No Objection Certificate',
    'Employment Verification Letter'
  ) NOT NULL,
  `assigned_brand` VARCHAR(100) NOT NULL,
  `issue_date` DATE NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `payload_json` JSON NOT NULL,
  `clauses_json` JSON NULL,
  `custom_remarks` LONGTEXT NULL,
  `signatory_name` VARCHAR(150) NULL,
  `signatory_designation` VARCHAR(150) NULL,
  `version` INT UNSIGNED NOT NULL DEFAULT 1,
  `generated_by` INT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_hr_doc_number` (`document_number`),
  KEY `idx_hr_doc_emp` (`employee_id`, `document_type`),
  CONSTRAINT `fk_hr_doc_emp` FOREIGN KEY (`employee_id`) REFERENCES `portal_employees` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Employee Attendance
CREATE TABLE IF NOT EXISTS `portal_attendance` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `employee_id` INT UNSIGNED NOT NULL,
  `attendance_date` DATE NOT NULL,
  `check_in` TIME NULL,
  `check_out` TIME NULL,
  `working_hours` DECIMAL(5,2) NULL DEFAULT 0.00,
  `status` ENUM('Present', 'Absent', 'Half Day', 'Weekly Off', 'Paid Leave', 'Unpaid Leave', 'Holiday', 'Work From Home', 'On Duty') NOT NULL DEFAULT 'Present',
  `remarks` VARCHAR(255) NULL,
  `updated_by` INT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_emp_date` (`employee_id`, `attendance_date`),
  KEY `idx_att_date` (`attendance_date`),
  CONSTRAINT `fk_att_emp` FOREIGN KEY (`employee_id`) REFERENCES `portal_employees` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Payroll & Payslips
CREATE TABLE IF NOT EXISTS `portal_payroll` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `payslip_number` VARCHAR(60) NOT NULL,
  `employee_id` INT UNSIGNED NOT NULL,
  `salary_month` VARCHAR(7) NOT NULL, -- YYYY-MM
  `assigned_brand` VARCHAR(100) NOT NULL,
  `working_days` DECIMAL(5,1) NOT NULL DEFAULT 30.0,
  `present_days` DECIMAL(5,1) NOT NULL DEFAULT 30.0,
  `paid_leaves` DECIMAL(5,1) NOT NULL DEFAULT 0.0,
  `unpaid_leaves` DECIMAL(5,1) NOT NULL DEFAULT 0.0,
  `payable_days` DECIMAL(5,1) NOT NULL DEFAULT 30.0,
  -- Earnings
  `basic_salary` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `hra` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `special_allowance` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `other_allowances` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `incentives` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `bonus` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `other_earnings` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  -- Deductions
  `pf_deduction` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `esi_deduction` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `professional_tax` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `tds_deduction` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `unpaid_leave_deduction` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `other_deductions` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  -- Summary
  `gross_earnings` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `total_deductions` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `net_salary` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `adjustment_remarks` TEXT NULL,
  `approval_status` ENUM('Draft', 'Under Review', 'Approved', 'Issued') NOT NULL DEFAULT 'Draft',
  `revision_number` INT UNSIGNED NOT NULL DEFAULT 1,
  `approved_by` INT UNSIGNED NULL,
  `issued_at` DATETIME NULL,
  `created_by` INT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_payslip_number` (`payslip_number`),
  UNIQUE KEY `uq_emp_month` (`employee_id`, `salary_month`),
  KEY `idx_payroll_month_status` (`salary_month`, `approval_status`),
  CONSTRAINT `fk_payroll_emp` FOREIGN KEY (`employee_id`) REFERENCES `portal_employees` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Finance Invoices (Generated + Manually Uploaded)
CREATE TABLE IF NOT EXISTS `portal_invoices` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `invoice_number` VARCHAR(60) NOT NULL,
  `source_type` ENUM('generated', 'uploaded') NOT NULL DEFAULT 'generated',
  `invoice_type` VARCHAR(80) NOT NULL DEFAULT 'Tax Invoice',
  `invoice_category` VARCHAR(80) NULL DEFAULT 'Service Invoice',
  `assigned_brand` ENUM('Growhys Innovations', 'Hyskilled', 'Compare Degree') NOT NULL DEFAULT 'Growhys Innovations',
  `invoice_date` DATE NOT NULL,
  `due_date` DATE NULL,
  -- Issued By
  `issued_by_name` VARCHAR(200) NOT NULL DEFAULT 'Growhys Innovations Private Limited',
  `issued_by_address` TEXT NULL,
  `issued_by_gstin` VARCHAR(40) NULL,
  `issued_by_contact` VARCHAR(150) NULL,
  -- Issued To
  `issued_to_name` VARCHAR(200) NOT NULL,
  `issued_to_address` TEXT NULL,
  `issued_to_gstin` VARCHAR(40) NULL,
  `issued_to_contact_person` VARCHAR(150) NULL,
  `issued_to_email` VARCHAR(191) NULL,
  `issued_to_mobile` VARCHAR(30) NULL,
  -- Items & Totals
  `items_json` JSON NULL,
  `taxable_value` DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  `cgst_amount` DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  `sgst_amount` DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  `igst_amount` DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  `gst_amount` DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  `total_amount` DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  -- Payment & Status
  `payment_status` ENUM('Draft', 'Pending', 'Paid', 'Unpaid', 'Overdue', 'Cancelled') NOT NULL DEFAULT 'Pending',
  `payment_date` DATE NULL,
  `payment_terms` TEXT NULL,
  `bank_details` TEXT NULL,
  `upi_info` VARCHAR(150) NULL,
  `remarks` TEXT NULL,
  -- Uploaded document attachment
  `attachment_key` VARCHAR(500) NULL,
  `attachment_filename` VARCHAR(255) NULL,
  `attachment_storage` ENUM('r2', 'local') NULL,
  `revision_number` INT UNSIGNED NOT NULL DEFAULT 1,
  `created_by` INT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_invoice_number` (`invoice_number`),
  KEY `idx_inv_brand_status` (`assigned_brand`, `payment_status`),
  KEY `idx_inv_date` (`invoice_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Document Templates & Portal Settings
CREATE TABLE IF NOT EXISTS `portal_settings` (
  `setting_key` VARCHAR(120) NOT NULL,
  `setting_value` LONGTEXT NULL,
  `category` VARCHAR(60) NOT NULL DEFAULT 'general',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
