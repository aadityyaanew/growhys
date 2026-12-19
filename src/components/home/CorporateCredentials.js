import { ShieldCheck, Building2, FileCheck2, UserCheck, Phone, Mail, MapPin } from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';

export default function CorporateCredentials({ settings }) {
  const credentials = [
    {
      label: 'Company Name',
      value: settings?.company_name || 'Growhys Innovations Private Limited',
      icon: Building2,
      mono: false,
    },
    {
      label: 'Entity Classification',
      value: settings?.company_type || 'Private Limited Company',
      icon: FileCheck2,
      mono: false,
    },
    {
      label: 'Corporate Identification Number (CIN)',
      value: settings?.cin || 'U85220UP2025PTC228032',
      icon: ShieldCheck,
      mono: true,
    },
    {
      label: 'Managing Director',
      value: settings?.managing_director || 'Sanjeev Kumar',
      icon: UserCheck,
      mono: false,
    },
    {
      label: 'GST Registration',
      value: settings?.gst_number ? settings.gst_number : (settings?.gst_status || 'Registered'),
      icon: ShieldCheck,
      badge: true,
    },
    {
      label: 'IEC Registration',
      value: settings?.iec_number ? settings.iec_number : (settings?.iec_status || 'Registered'),
      icon: ShieldCheck,
      badge: true,
    },
    {
      label: 'MSME Registration',
      value: settings?.msme_number ? settings.msme_number : (settings?.msme_status || 'Registered'),
      icon: ShieldCheck,
      badge: true,
    },
    {
      label: 'Official Contact',
      value: `${settings?.phone || '+91 8076480188'} • ${settings?.email || 'info@growhysinnovations.com'}`,
      icon: Phone,
      mono: false,
    },
  ];

  return (
    <section className="py-16 lg:py-20 bg-[#F7F9FC] border-t border-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Corporate Information"
          title="Registered Credentials & Governance"
          description="Official registration details for Growhys Innovations Private Limited. Confidential registration numbers are kept private unless published by the administrator."
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {credentials.map((cred) => {
            const Icon = cred.icon;
            return (
              <div
                key={cred.label}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
              >
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Icon className="h-4 w-4 text-[#0052FF] shrink-0" />
                  <span>{cred.label}</span>
                </div>
                <div className="mt-2.5">
                  {cred.badge ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {cred.value}
                    </span>
                  ) : (
                    <div
                      className={`text-sm font-bold text-[#0B1224] break-words ${
                        cred.mono ? 'font-mono text-[13px]' : ''
                      }`}
                    >
                      {cred.value}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex items-start gap-3">
          <MapPin className="h-5 w-5 text-[#FF6B00] shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-medium text-slate-500">Registered Office Address</div>
            <div className="mt-1 text-sm font-bold text-[#0B1224] leading-relaxed">
              {settings?.headquarters ||
                '19th Floor, A-1915A, Tower-A, Spectrum Metro Mall, Sector 75, Gardenia Gateway, Gautambuddha Nagar, Uttar Pradesh - 201316, India'}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5" />
            For official corporate verification requests, contact{' '}
            <a href={`mailto:${settings?.email || 'info@growhysinnovations.com'}`} className="font-semibold text-[#0052FF] hover:underline">
              {settings?.email || 'info@growhysinnovations.com'}
            </a>
            .
          </span>
        </div>
      </div>
    </section>
  );
}
