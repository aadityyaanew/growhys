'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, AlertCircle, Send } from 'lucide-react';
import { ENQUIRY_CATEGORIES } from '@/lib/constants';

export default function ContactFormClient({ initialCategory = 'General Enquiry' }) {
  const validInitial = ENQUIRY_CATEGORIES.includes(initialCategory)
    ? initialCategory
    : 'General Enquiry';

  const [form, setForm] = useState({
    category: validInitial,
    full_name: '',
    organization: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    website_honeypot: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successRef, setSuccessRef] = useState('');

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, source_page: 'contact' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit your enquiry.');
      } else {
        setSuccessRef(data.reference_number);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#0B1224] placeholder:text-slate-400 focus:border-[#0052FF] focus:outline-none focus:ring-2 focus:ring-[#0052FF]/15';

  if (successRef) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xs">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h3 className="mt-4 text-2xl font-bold text-[#0B1224]">Enquiry Submitted</h3>
        <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
          Thank you for contacting Growhys Innovations Private Limited. Our team will respond to your {form.category.toLowerCase()} shortly.
        </p>
        <div className="mx-auto mt-6 max-w-xs rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Reference Number
          </div>
          <div className="mt-1 font-mono text-lg font-bold text-[#0052FF] select-all">
            {successRef}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setSuccessRef('');
            setForm((f) => ({ ...f, full_name: '', organization: '', email: '', phone: '', subject: '', message: '' }));
          }}
          className="mt-7 rounded-xl bg-[#0B1224] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#13203C] cursor-pointer"
        >
          Send Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-slate-200/80 bg-white p-7 sm:p-9 shadow-sm space-y-5"
    >
      {/* Category Pills */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
          Select Enquiry Type
        </label>
        <div className="flex flex-wrap gap-2">
          {ENQUIRY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => update('category', cat)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                form.category === cat
                  ? 'border-[#0B1224] bg-[#0B1224] text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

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

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name *</label>
          <input required className={inputClass} value={form.full_name} onChange={(e) => update('full_name', e.target.value)} placeholder="Your name" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Organization / University (optional)</label>
          <input className={inputClass} value={form.organization} onChange={(e) => update('organization', e.target.value)} placeholder="Company or institution name" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address *</label>
          <input required type="email" className={inputClass} value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="you@example.com" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Contact Number *</label>
          <input required className={inputClass} value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="+91 9XXXXXXXXX" />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">Subject</label>
        <input className={inputClass} value={form.subject} onChange={(e) => update('subject', e.target.value)} placeholder={`Regarding ${form.category}`} />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">Message *</label>
        <textarea required rows={5} className={inputClass} value={form.message} onChange={(e) => update('message', e.target.value)} placeholder="Tell us how Growhys Innovations can support you..." />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#0B1224] px-7 py-3 text-sm font-semibold text-white hover:bg-[#13203C] disabled:opacity-60 transition-colors cursor-pointer"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {submitting ? 'Sending...' : 'Submit Enquiry'}
      </button>
    </form>
  );
}
