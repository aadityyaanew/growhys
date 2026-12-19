'use client';

import { useState } from 'react';
import { Upload, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import Modal from '@/components/ui/Modal';

export default function ApplicationModal({ open, onClose, job, defaultType = 'job' }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successRef, setSuccessRef] = useState('');
  const [resumeFile, setResumeFile] = useState(null);

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    mobile: '',
    city: '',
    qualification: '',
    college_university: '',
    current_year_of_study: '',
    role_applied: job?.title || '',
    listing_type: job?.listing_type || defaultType,
    relevant_experience: '',
    skills: '',
    linkedin_url: '',
    portfolio_url: '',
    cover_letter: '',
    consent_accepted: false,
    website_honeypot: '',
  });

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleClose() {
    setError('');
    setSuccessRef('');
    setResumeFile(null);
    onClose?.();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!resumeFile) {
      setError('Please upload your resume in PDF, DOC, or DOCX format.');
      return;
    }
    if (!form.consent_accepted) {
      setError('Please accept the consent checkbox to proceed.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      if (job?.id) fd.append('job_id', String(job.id));
      fd.append('role_applied', job?.title || form.role_applied);
      fd.append('listing_type', job?.listing_type || form.listing_type);
      fd.append('full_name', form.full_name);
      fd.append('email', form.email);
      fd.append('mobile', form.mobile);
      fd.append('city', form.city);
      fd.append('qualification', form.qualification);
      fd.append('college_university', form.college_university);
      fd.append('current_year_of_study', form.current_year_of_study);
      fd.append('relevant_experience', form.relevant_experience);
      fd.append('skills', form.skills);
      fd.append('linkedin_url', form.linkedin_url);
      fd.append('portfolio_url', form.portfolio_url);
      fd.append('cover_letter', form.cover_letter);
      fd.append('consent_accepted', String(form.consent_accepted));
      fd.append('website_honeypot', form.website_honeypot);
      fd.append('resume', resumeFile);

      const res = await fetch('/api/applications', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit application.');
      } else {
        setSuccessRef(data.reference_number);
      }
    } catch {
      setError('Network error while submitting. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0B1224] placeholder:text-slate-400 focus:border-[#0052FF] focus:outline-none focus:ring-2 focus:ring-[#0052FF]/15';

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={job ? `Apply for ${job.title}` : 'Submit Your Application'}
      subtitle={job ? `${job.department} • ${job.location} • ${job.work_mode}` : 'Growhys Innovations Private Limited'}
      maxWidth="max-w-2xl"
    >
      {successRef ? (
        <div className="py-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h4 className="mt-4 text-xl font-bold text-[#0B1224]">Application Submitted Successfully</h4>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
            Thank you for applying at Growhys Innovations Private Limited. A confirmation email will be sent to your registered email address.
          </p>
          <div className="mx-auto mt-6 max-w-xs rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Application Reference Number
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-[#0052FF] select-all">
              {successRef}
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="mt-7 rounded-xl bg-[#0B1224] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#13203C] cursor-pointer"
          >
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Honeypot */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.website_honeypot}
            onChange={(e) => update('website_honeypot', e.target.value)}
            className="hidden"
          />

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {!job && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Role / Position *</label>
                <input
                  required
                  className={inputClass}
                  placeholder="e.g., Digital Marketing Intern"
                  value={form.role_applied}
                  onChange={(e) => update('role_applied', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Opportunity Type *</label>
                <select
                  className={inputClass}
                  value={form.listing_type}
                  onChange={(e) => update('listing_type', e.target.value)}
                >
                  <option value="job">Full-Time Job</option>
                  <option value="internship">Internship</option>
                </select>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name *</label>
              <input required className={inputClass} value={form.full_name} onChange={(e) => update('full_name', e.target.value)} placeholder="Your full name" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address *</label>
              <input required type="email" className={inputClass} value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="you@example.com" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Mobile Number *</label>
              <input required className={inputClass} value={form.mobile} onChange={(e) => update('mobile', e.target.value)} placeholder="+91 9XXXXXXXXX" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">City *</label>
              <input required className={inputClass} value={form.city} onChange={(e) => update('city', e.target.value)} placeholder="e.g., Noida / Delhi" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Qualification *</label>
              <input required className={inputClass} value={form.qualification} onChange={(e) => update('qualification', e.target.value)} placeholder="e.g., MBA / B.Tech / BBA" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">College / University</label>
              <input className={inputClass} value={form.college_university} onChange={(e) => update('college_university', e.target.value)} placeholder="Institution name" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Current Year of Study</label>
              <input className={inputClass} value={form.current_year_of_study} onChange={(e) => update('current_year_of_study', e.target.value)} placeholder="e.g., Final Year / Graduated" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Relevant Experience</label>
              <input className={inputClass} value={form.relevant_experience} onChange={(e) => update('relevant_experience', e.target.value)} placeholder="e.g., Fresher / 2 years in EdTech" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Key Skills</label>
              <input className={inputClass} value={form.skills} onChange={(e) => update('skills', e.target.value)} placeholder="e.g., SEO, Counseling, React" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">LinkedIn Profile</label>
              <input className={inputClass} value={form.linkedin_url} onChange={(e) => update('linkedin_url', e.target.value)} placeholder="https://linkedin.com/in/..." />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Portfolio / GitHub URL (optional)</label>
              <input className={inputClass} value={form.portfolio_url} onChange={(e) => update('portfolio_url', e.target.value)} placeholder="https://..." />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Upload Resume (PDF, DOC, DOCX — max 5 MB) *</label>
            <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-center hover:border-[#0052FF]/50 hover:bg-[#0052FF]/[0.02] transition-colors cursor-pointer">
              <Upload className="h-5 w-5 text-[#0052FF]" />
              <span className="mt-2 text-xs font-semibold text-[#0B1224]">
                {resumeFile ? resumeFile.name : 'Click to upload your resume'}
              </span>
              <span className="mt-0.5 text-[11px] text-slate-500">
                {resumeFile ? `${(resumeFile.size / 1024 / 1024).toFixed(2)} MB` : 'PDF, DOC or DOCX up to 5 MB'}
              </span>
              <input
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="sr-only"
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Cover Letter (optional)</label>
            <textarea
              rows={3}
              className={inputClass}
              value={form.cover_letter}
              onChange={(e) => update('cover_letter', e.target.value)}
              placeholder="Briefly tell us why you're interested in joining Growhys..."
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={form.consent_accepted}
              onChange={(e) => update('consent_accepted', e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-[#0052FF] focus:ring-[#0052FF]"
            />
            <span>
              I consent to Growhys Innovations Private Limited storing and processing my application information for recruitment evaluation.
            </span>
          </label>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B1224] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#13203C] disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
