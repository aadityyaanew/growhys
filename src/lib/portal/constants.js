export const PORTAL_BRANDS = [
  {
    value: 'Growhys Innovations',
    label: 'Growhys Innovations Private Limited (Corporate)',
    logo: '/images/growhys-logo.jpg',
    color: '#0052FF',
  },
  {
    value: 'Hyskilled',
    label: 'Hyskilled',
    logo: '/images/hyskilled-logo.jpg',
    color: '#C8102E',
  },
  {
    value: 'Compare Degree',
    label: 'Compare Degree',
    logo: '/images/compare-degree-logo.jpg',
    color: '#991B1B',
  },
];

export const LEGAL_EMPLOYER = {
  name: 'Growhys Innovations Private Limited',
  cin: 'U85220UP2025PTC228032',
  address:
    '19th Floor, A-1915A, Tower-A, Spectrum Metro Mall, Sector 75, Gardenia Gateway, Gautambuddha Nagar, Uttar Pradesh - 201316, India',
  email: 'info@growhysinnovations.com',
  phone: '+91 8076480188',
  signatory: 'Sanjeev Kumar',
  signatory_designation: 'Managing Director',
};

export const PORTAL_ROLES = [
  { value: 'super_admin', label: 'Super Admin' },
  { value: 'hr_manager', label: 'HR Manager' },
  { value: 'finance_manager', label: 'Finance Manager' },
];

export const PORTAL_DEFAULT_PERMISSIONS = {
  super_admin: [
    'dashboard', 'employees', 'attendance', 'documents',
    'payroll', 'invoices', 'reports', 'settings', 'users', 'audit',
  ],
  hr_manager: [
    'dashboard', 'employees', 'attendance', 'documents',
    'payroll', 'reports',
  ],
  finance_manager: [
    'dashboard', 'payroll', 'invoices', 'reports',
  ],
};

export const EMPLOYMENT_TYPES = ['Full Time', 'Part Time', 'Internship', 'Contract'];
export const EMPLOYMENT_STATUSES = ['Active', 'On Probation', 'On Notice Period', 'Relieved', 'Terminated'];
export const WORK_MODES = ['Office', 'Hybrid', 'Remote'];
export const ATTENDANCE_STATUSES = [
  'Present', 'Absent', 'Half Day', 'Weekly Off',
  'Paid Leave', 'Unpaid Leave', 'Holiday', 'Work From Home', 'On Duty',
];
export const PAYROLL_STATUSES = ['Draft', 'Under Review', 'Approved', 'Issued'];
export const INVOICE_STATUSES = ['Draft', 'Pending', 'Paid', 'Unpaid', 'Overdue', 'Cancelled'];
export const INVOICE_CATEGORIES = [
  'University Billing', 'Marketing Services', 'Training Services',
  'Consulting', 'Software / Tech', 'Vendor Expense', 'Other',
];

export const HR_DOCUMENT_TYPES = [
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
  'Employment Verification Letter',
];

export const DEFAULT_OFFER_CLAUSES = [
  '1. Employment Offer & Acceptance: Your employment is offered by Growhys Innovations Private Limited (the legal employer) and assigned to the designated operating brand/business unit.',
  '2. Designation & Responsibilities: You shall perform all duties associated with your designated role and any additional responsibilities assigned by management.',
  '3. Compensation & Payment Terms: Monthly compensation shall be paid via bank transfer in accordance with company payroll cycles and applicable statutory deductions.',
  '4. Working Hours & Working Days: Standard working hours and weekly offs shall follow company operational policies applicable to your assigned department.',
  '5. Probation Period: You will undergo a probation period as specified in your offer details, subject to performance review and confirmation.',
  '6. Leave & Attendance Policy: Attendance marking and leave approvals are governed by the Growhys HR & Leave Policy.',
  '7. Confidentiality & Data Protection: You must maintain strict confidentiality of company, student, university, and financial information during and after employment.',
  '8. Company Policies & Code of Conduct: You agree to abide by all workplace ethics, IT security rules, and corporate governance standards.',
  '9. Intellectual Property Ownership: All work products, software, designs, and materials created during employment remain the sole property of Growhys Innovations Private Limited.',
  '10. Conflict of Interest: You shall not engage in any competing business or secondary employment without prior written consent from management.',
  '11. Termination & Notice Period: Either party may terminate employment by providing the applicable written notice period or pay in lieu thereof as per policy.',
  '12. Document Verification: This offer is contingent upon satisfactory verification of submitted academic, identity, and prior employment records.',
  '13. Acceptance & Joining Requirements: Please sign and return a copy of this letter to confirm acceptance and report on the stated joining date with original documents.',
];

export const DEFAULT_APPOINTMENT_CLAUSES = [
  '1. Employment Confirmation: Growhys Innovations Private Limited confirms your appointment under the terms and conditions set forth herein.',
  '2. Roles & Responsibilities: You will execute the duties assigned to your role diligently and report to your designated Reporting Manager.',
  '3. Salary & Benefits: Your compensation follows the agreed salary structure attached to your employee record, subject to applicable statutory deductions.',
  '4. Attendance & Working Hours: Punctuality and approved attendance logs are mandatory for monthly payroll processing.',
  '5. Leave Policy: Leave entitlements accrue and are availed in accordance with company HR policy.',
  '6. Confidentiality & Non-Disclosure: All proprietary data, client lists, pricing, and student databases must remain strictly confidential.',
  '7. Company Assets & Property: Laptops, ID cards, credentials, and documents issued must be safeguarded and returned upon separation.',
  '8. Code of Conduct: Professional integrity and respectful conduct are expected at all times.',
  '9. Notice Period & Separation: Resignation requires formal written notice as defined by company policy and completion of handover formalities.',
  '10. Termination: Management reserves the right to terminate employment for misconduct, breach of confidentiality, or non-compliance with policies.',
];

export const DEFAULT_LOI_CLAUSES = [
  '1. This Letter of Intent expresses Growhys Innovations Private Limited’s intent to offer you employment subject to completion of onboarding formalities.',
  '2. Final appointment is contingent upon submission and verification of required identity, educational, and experience documents.',
  '3. Please confirm your acceptance before the stated acceptance deadline.',
];
