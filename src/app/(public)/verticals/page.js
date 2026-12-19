import {
  TrendingUp,
  Building2,
  Compass,
  Cpu,
  Briefcase,
  Globe,
  Layers,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import Link from 'next/link';
import SectionHeading from '@/components/ui/SectionHeading';
import ContactCTA from '@/components/home/ContactCTA';
import { getVerticals, getSiteSettings } from '@/lib/cms';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Business Verticals',
  description:
    'Explore Growhys Innovations Private Limited business verticals across education marketing, university partnerships, student counseling, and skill development.',
};

const ICON_MAP = { TrendingUp, Building2, Compass, Cpu, Briefcase, Globe, Layers };

export default async function VerticalsPage() {
  const [verticals, settings] = await Promise.all([getVerticals(), getSiteSettings()]);

  return (
    <>
      <section className="relative overflow-hidden bg-white border-b border-slate-100 py-16 lg:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 corporate-grid opacity-60" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Business Verticals"
            title="Integrated Operations Across the Education Value Chain"
            description="Growhys Innovations supports universities, educational institutions, and learners through structured marketing, counseling, and skill-development verticals."
          />
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#F7F9FC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {verticals.map((v, idx) => {
            const Icon = ICON_MAP[v.icon_name] || Layers;
            const highlights = Array.isArray(v.highlights_json) ? v.highlights_json : [];
            const accent = v.accent_color || '#0052FF';
            return (
              <div
                key={v.slug}
                id={v.slug}
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-7 sm:p-10 shadow-xs"
              >
                <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                  <div className="lg:col-span-7">
                    <div className="flex items-center gap-3 mb-4">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-sm"
                        style={{ backgroundColor: accent }}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Vertical 0{idx + 1}
                      </span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1224]">{v.title}</h2>
                    <p className="mt-3 text-base leading-relaxed text-slate-600">
                      {v.short_description}
                    </p>
                    {v.full_description && (
                      <p className="mt-3 text-sm leading-relaxed text-slate-600">
                        {v.full_description}
                      </p>
                    )}
                    <div className="mt-6">
                      <Link
                        href="/contact?category=Business+Enquiry"
                        className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
                        style={{ color: accent }}
                      >
                        Discuss this vertical with our team
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>

                  <div className="lg:col-span-5">
                    <div className="rounded-2xl border border-slate-100 bg-[#F9FBFD] p-6">
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">
                        Key Capabilities
                      </div>
                      <ul className="space-y-2.5">
                        {highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2.5 text-sm text-slate-700">
                            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: accent }} />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <ContactCTA settings={settings} />
    </>
  );
}
