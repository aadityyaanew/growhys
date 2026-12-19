import Link from 'next/link';
import { ArrowRight, Mail, Phone } from 'lucide-react';
import ShimmerButton from '@/components/ui/ShimmerButton';

export default function ContactCTA({ settings }) {
  return (
    <section className="py-20 lg:py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#0B1224] px-6 py-14 sm:px-12 lg:px-16 lg:py-16 text-white shadow-xl">
          {/* Logo-inspired subtle top accent */}
          <div className="absolute top-0 left-0 right-0 h-1 growhys-gradient-bar" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#0052FF]/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-[#E11D8F]/15 blur-3xl"
          />

          <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-200 mb-4">
                Partner With Growhys
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
                Universities, Institutions, Students &amp; Partners — Let’s Build Together.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                Reach out to explore university partnerships, education marketing collaborations, student counseling support, or career opportunities at Growhys Innovations Private Limited.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-slate-200">
                <a
                  href={`tel:${(settings?.phone || '+91 8076480188').replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 hover:text-white"
                >
                  <Phone className="h-4 w-4 text-[#0EA5E9]" />
                  {settings?.phone || '+91 8076480188'}
                </a>
                <a
                  href={`mailto:${settings?.email || 'info@growhysinnovations.com'}`}
                  className="inline-flex items-center gap-2 hover:text-white"
                >
                  <Mail className="h-4 w-4 text-[#FF9F1C]" />
                  {settings?.email || 'info@growhysinnovations.com'}
                </a>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <ShimmerButton href="/contact" variant="brand" className="w-full sm:w-auto lg:w-56">
                Get in Touch
                <ArrowRight className="h-4 w-4" />
              </ShimmerButton>
              <Link
                href="/contact?category=University+Partnership"
                className="inline-flex w-full sm:w-auto lg:w-56 items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
              >
                University Partnership
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
