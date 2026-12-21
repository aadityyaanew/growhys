import Link from 'next/link';
import { Phone, Mail, ShieldCheck, ArrowUpRight, MapPin, LogIn } from 'lucide-react';

export default function Footer({ settings, brands = [] }) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-[#060B18] text-slate-300 overflow-hidden">
      {/* Logo-inspired top hairline gradient */}
      <div className="h-[3px] w-full growhys-gradient-bar" />

      {/* Subtle architectural ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-0 h-80 w-80 rounded-full bg-[#0052FF]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-[#6D28D9]/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Column 1: Company Identity */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="h-11 w-11 overflow-hidden rounded-xl bg-white p-0.5 shadow-md">
                <img
                  src={settings?.logo_url || '/images/growhys-logo.jpg'}
                  alt="Growhys Innovations Private Limited"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <div className="font-display text-lg font-extrabold tracking-tight text-white">
                  {settings?.company_name || 'Growhys Innovations Private Limited'}
                </div>
                <div className="text-[11px] font-medium text-slate-400">
                  {settings?.tagline || 'Education | Technology | Skills | Career Development'}
                </div>
              </div>
            </Link>

            <p className="text-sm leading-relaxed text-slate-400 max-w-sm">
              {settings?.footer_summary ||
                'An Indian education technology and skill development parent organization operating Hyskilled and Compare Degree to bridge learning and meaningful careers.'}
            </p>

            <div className="space-y-2.5 text-sm">
              <a
                href={`tel:${(settings?.phone || '+91 8076480188').replace(/\s+/g, '')}`}
                className="flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors"
              >
                <Phone className="h-4 w-4 text-[#0EA5E9]" />
                {settings?.phone || '+91 8076480188'}
              </a>
              <a
                href={`mailto:${settings?.email || 'info@growhysinnovations.com'}`}
                className="flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors"
              >
                <Mail className="h-4 w-4 text-[#E11D8F]" />
                {settings?.email || 'info@growhysinnovations.com'}
              </a>
              <div className="flex items-start gap-2.5 text-slate-400">
                <MapPin className="h-4 w-4 text-[#FF9F1C] shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  {settings?.headquarters ||
                    '19th Floor, A-1915A, Tower-A, Spectrum Metro Mall, Sector 75, Gardenia Gateway, Gautambuddha Nagar, Uttar Pradesh - 201316, India'}
                </span>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-white mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { href: '/', label: 'Home' },
                { href: '/about', label: 'About Us' },
                { href: '/verticals', label: 'Our Services' },
                { href: '/brands', label: 'Our Brands' },
                { href: '/careers', label: 'Careers' },
                { href: '/contact', label: 'Contact Us' },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-slate-400 hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Our Brands */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-white mb-4">
              Our Brands
            </h4>
            <div className="space-y-3">
              {brands.map((brand) => (
                <Link
                  key={brand.slug}
                  href={`/brands#${brand.slug}`}
                  className="group block rounded-xl border border-white/10 bg-white/[0.03] p-3.5 hover:border-white/25 hover:bg-white/[0.06] transition-all"
                >
                  {brand.logo_url && (
                    <div className="mb-2.5 inline-flex h-9 max-w-[165px] items-center rounded-lg bg-white px-2.5 py-1">
                      <img
                        src={brand.logo_url}
                        alt={brand.name}
                        className="h-full w-auto max-w-full object-contain"
                      />
                    </div>
                  )}
                  <div className="flex items-center justify-between text-sm font-semibold text-white">
                    <span>{brand.name}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-white transition-colors" />
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{brand.tagline || brand.category}</p>
                </Link>
              ))}
            </div>
          </div>

          {/* Column 4: Corporate Credentials */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-white mb-4">
              Corporate Information
            </h4>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-2.5 text-xs">
              <div>
                <div className="text-slate-500 uppercase tracking-wider text-[10px]">CIN</div>
                <div className="font-mono text-slate-100 mt-0.5 select-all">
                  {settings?.cin || 'U85220UP2025PTC228032'}
                </div>
              </div>
              <div className="border-t border-white/10 pt-2.5 flex items-center justify-between">
                <span className="text-slate-400">Entity Type</span>
                <span className="text-slate-200 font-medium">{settings?.company_type || 'Private Limited'}</span>
              </div>
              {[
                { label: 'GST', status: settings?.gst_status || 'Registered', num: settings?.gst_number },
                { label: 'IEC', status: settings?.iec_status || 'Registered', num: settings?.iec_number },
                { label: 'MSME', status: settings?.msme_status || 'Registered', num: settings?.msme_number },
              ].map((cred) => (
                <div key={cred.label} className="flex items-center justify-between">
                  <span className="text-slate-400">{cred.label}</span>
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {cred.num ? cred.num : cred.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500">
          <p>
            © {year} {settings?.company_name || 'Growhys Innovations Private Limited'}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/privacy-policy" className="hover:text-slate-300 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-slate-300 transition-colors">
              Terms &amp; Conditions
            </Link>
            <Link
              href="/internal-portal/login"
              className="inline-flex items-center gap-1.5 hover:text-slate-200 transition-colors"
            >
              <LogIn className="h-3.5 w-3.5" />
              Employee Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
