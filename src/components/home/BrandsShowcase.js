import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, Sparkles, GraduationCap } from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';
import Reveal from '@/components/ui/Reveal';
import BorderBeamCard from '@/components/ui/BorderBeam';

export default function BrandsShowcase({ brands = [] }) {
  return (
    <section className="py-20 lg:py-24 bg-[#F7F9FC] border-y border-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Our Brand Ecosystem"
          title="Operating Brands Under Growhys Innovations"
          description="Specialized platforms addressing skill development and online higher education discovery with distinct identities and shared corporate standards."
          align="center"
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {brands.map((brand, idx) => {
            const features = Array.isArray(brand.features_json) ? brand.features_json : [];
            const c1 = brand.accent_color || (idx === 0 ? '#6D28D9' : '#0052FF');
            const c2 = brand.secondary_color || (idx === 0 ? '#E11D8F' : '#0EA5E9');
            return (
              <Reveal key={brand.slug} delay={idx * 0.08}>
                <BorderBeamCard className="h-full" innerClassName="p-7 sm:p-8 flex flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      {brand.logo_url ? (
                        <div className="mb-3 inline-flex h-14 max-w-[240px] items-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-xs">
                          <img
                            src={brand.logo_url}
                            alt={brand.name}
                            className="h-full w-auto max-w-full object-contain"
                          />
                        </div>
                      ) : (
                        <div
                          className="mb-3 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-md"
                          style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}
                        >
                          {idx === 0 ? (
                            <Sparkles className="h-7 w-7" />
                          ) : (
                            <GraduationCap className="h-7 w-7" />
                          )}
                        </div>
                      )}
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          {brand.category}
                        </div>
                        <h3 className="text-2xl font-extrabold text-[#0B1224]">{brand.name}</h3>
                      </div>
                    </div>
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-700 capitalize shrink-0">
                      {brand.status === 'coming_soon' ? 'Coming Soon' : 'Operating Brand'}
                    </span>
                  </div>

                  {brand.tagline && (
                    <div
                      className="mt-5 inline-block text-sm font-bold tracking-tight"
                      style={{ color: c1 }}
                    >
                      “{brand.tagline}”
                    </div>
                  )}

                  <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-600">
                    {brand.short_description}
                  </p>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1">
                    {features.slice(0, 6).map((feat) => (
                      <div key={feat} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: c1 }} />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-3">
                    <Link
                      href={`/brands#${brand.slug}`}
                      className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5"
                      style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}
                    >
                      {brand.cta_label || `Explore ${brand.name}`}
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    {brand.website_url && (
                      <a
                        href={brand.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        Official Website
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </BorderBeamCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
