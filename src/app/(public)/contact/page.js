import { Phone, Mail, MapPin, ShieldCheck, Building2 } from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';
import ContactFormClient from '@/components/contact/ContactFormClient';
import { getSiteSettings } from '@/lib/cms';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contact Us',
  description:
    'Connect with Growhys Innovations Private Limited for business enquiries, university partnerships, student guidance, or career inquiries.',
};

export default async function ContactPage({ searchParams }) {
  const sp = await searchParams;
  const settings = await getSiteSettings();

  return (
    <>
      <section className="relative overflow-hidden bg-white border-b border-slate-100 py-16 lg:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 corporate-grid opacity-60" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Contact Growhys"
            title="Connect With Our Corporate Team"
            description="Whether you represent a university, business partner, prospective student, or candidate — submit your enquiry and it will be routed directly to the right team."
          />
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-[#F7F9FC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Left Info Cards */}
            <div className="lg:col-span-4 space-y-5">
              <div className="rounded-3xl bg-[#0B1224] p-7 text-white shadow-lg">
                <div className="h-1 w-16 rounded-full growhys-gradient-bar mb-5" />
                <h2 className="text-xl font-bold">{settings.company_name}</h2>
                <p className="mt-1.5 text-xs text-slate-400">{settings.tagline}</p>

                <div className="mt-6 space-y-4 text-sm">
                  <a
                    href={`tel:${(settings.phone || '+91 8076480188').replace(/\s+/g, '')}`}
                    className="flex items-start gap-3 text-slate-200 hover:text-white"
                  >
                    <Phone className="h-4 w-4 text-[#0EA5E9] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-slate-400">Official Phone</div>
                      <div className="font-semibold">{settings.phone || '+91 8076480188'}</div>
                    </div>
                  </a>
                  <a
                    href={`mailto:${settings.email || 'info@growhysinnovations.com'}`}
                    className="flex items-start gap-3 text-slate-200 hover:text-white"
                  >
                    <Mail className="h-4 w-4 text-[#E11D8F] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-slate-400">Official Email</div>
                      <div className="font-semibold">{settings.email || 'info@growhysinnovations.com'}</div>
                    </div>
                  </a>
                  <div className="flex items-start gap-3 text-slate-300">
                    <MapPin className="h-4 w-4 text-[#FF9F1C] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-slate-400">Registered Office</div>
                      <div className="leading-relaxed">
                        {settings.headquarters ||
                          '19th Floor, A-1915A, Tower-A, Spectrum Metro Mall, Sector 75, Gardenia Gateway, Gautambuddha Nagar, Uttar Pradesh - 201316, India'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200/80 bg-white p-6 space-y-3 text-xs">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0B1224]">
                  <Building2 className="h-4 w-4 text-[#0052FF]" />
                  Corporate Credentials
                </div>
                <div className="font-mono text-slate-700">CIN: {settings.cin || 'U85220UP2025PTC228032'}</div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {['GST Registered', 'IEC Registered', 'MSME Registered'].map((b) => (
                    <span key={b} className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <ShieldCheck className="h-3 w-3" />
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Multi-Category Enquiry Form */}
            <div className="lg:col-span-8">
              <ContactFormClient initialCategory={sp?.category} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
