import { z } from 'zod';

export const enquirySchema = z.object({
  category: z.enum([
    'General Enquiry',
    'Business Enquiry',
    'University Partnership',
    'Student Enquiry',
    'Career Enquiry',
  ]).default('General Enquiry'),
  full_name: z.string().trim().min(2, 'Please enter your full name').max(150),
  organization: z.string().trim().max(200).optional().or(z.literal('')),
  email: z.string().trim().email('Please enter a valid email address').max(191),
  phone: z.string().trim().min(7, 'Please enter a valid phone number').max(25),
  subject: z.string().trim().max(255).optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Please share a brief message (at least 10 characters)').max(4000),
  source_page: z.string().trim().max(120).optional().or(z.literal('')),
  website_honeypot: z.string().max(0).optional(), // Spam trap
});

export const applicationSchema = z.object({
  job_id: z.union([z.string(), z.number()]).optional().nullable(),
  role_applied: z.string().trim().min(2, 'Role is required').max(200),
  listing_type: z.enum(['job', 'internship']).default('job'),
  full_name: z.string().trim().min(2, 'Full name is required').max(150),
  email: z.string().trim().email('Valid email is required').max(191),
  mobile: z.string().trim().min(7, 'Valid mobile number is required').max(25),
  city: z.string().trim().min(2, 'City is required').max(120),
  qualification: z.string().trim().min(2, 'Educational qualification is required').max(150),
  college_university: z.string().trim().max(200).optional().or(z.literal('')),
  current_year_of_study: z.string().trim().max(60).optional().or(z.literal('')),
  relevant_experience: z.string().trim().max(255).optional().or(z.literal('')),
  skills: z.string().trim().max(1000).optional().or(z.literal('')),
  linkedin_url: z.string().trim().max(500).optional().or(z.literal('')),
  portfolio_url: z.string().trim().max(500).optional().or(z.literal('')),
  cover_letter: z.string().trim().max(4000).optional().or(z.literal('')),
  consent_accepted: z.boolean().refine((v) => v === true, {
    message: 'You must agree to the processing of your application information.',
  }),
  website_honeypot: z.string().max(0).optional(),
});

export const jobListingSchema = z.object({
  listing_type: z.enum(['job', 'internship']).default('job'),
  title: z.string().trim().min(2).max(200),
  department: z.string().trim().min(2).max(120),
  employment_type: z.string().trim().min(2).max(80).default('Full-Time'),
  location: z.string().trim().min(2).max(150),
  work_mode: z.enum(['On-site', 'Hybrid', 'Remote']).default('On-site'),
  experience_required: z.string().trim().max(120).optional().or(z.literal('')),
  stipend_or_ctc: z.string().trim().max(120).optional().or(z.literal('')),
  description: z.string().trim().min(10),
  responsibilities: z.string().trim().optional().or(z.literal('')),
  required_skills: z.string().trim().optional().or(z.literal('')),
  qualifications: z.string().trim().optional().or(z.literal('')),
  openings_count: z.coerce.number().int().min(1).max(500).default(1),
  deadline: z.string().optional().nullable().or(z.literal('')),
  status: z.enum(['active', 'inactive', 'archived']).default('active'),
});

export function validateResumeFile(file) {
  if (!file) return { valid: false, error: 'Resume file is required (PDF, DOC, or DOCX).' };
  const allowedExt = ['.pdf', '.doc', '.docx'];
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  const maxBytes = 5 * 1024 * 1024; // 5 MB
  const lowerName = String(file.name || '').toLowerCase();
  const extOk = allowedExt.some((ext) => lowerName.endsWith(ext));
  const typeOk = !file.type || allowedTypes.includes(file.type);
  if (!extOk && !typeOk) {
    return { valid: false, error: 'Only PDF, DOC, or DOCX resume files are allowed.' };
  }
  if (file.size > maxBytes) {
    return { valid: false, error: 'Resume file size must be 5 MB or less.' };
  }
  return { valid: true };
}
