import { ArrowUpRight, CheckCircle2, Sparkles, GraduationCap } from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';
import BorderBeamCard from '@/components/ui/BorderBeam';
import ContactCTA from '@/components/home/ContactCTA';
import { getBrands, getSiteSettings } from '@/lib/cms';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Our Brands — Hyskilled & Compare Degree',
  description:
    'Discover the operating brands under Growhys Innovations Private Limited: Hyskilled (AI-powered learning & skill development) and Compare Degree (online university comparison & counseling).',
};

export default async function BrandsPage() {
  const [brands, settings] = await Promise.all([getBrands(), getSiteSettings()]);

  return (
    <>
      <section className="relative overflow-hidden bg-white border-b border-slate-100 py-16 lg:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 corporate-grid opacity-60" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Brand Ecosystem"
            title="Operating Brands Powered by Growhys Innovations"
            description="Growhys Innovations Private Limited operates dedicated platforms serving learners, working professionals, and university partners."
          />
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#F7F9FC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {brands.map((brand, idx) => {
            const c1 = brand.accent_color || (idx === 0 ? '#6D28D9' : '#0052FF');
            const c2 = brand.secondary_color || (idx === 0 ? '#E11D8F' : '#0EA5E9');
            const features = Array.isArray(brand.features_json) ? brand.features_json : [];

            return (
              <div key={brand.slug} id={brand.slug} className="scroll-mt-24">
                <BorderBeamCard innerClassName="p-8 sm:p-10 lg:p-12">
                  <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
                    <div className="lg:col-span-7">
                      <div className="space-y-3">
                        {brand.logo_url ? (
                          <div className="inline-flex h-20 max-w-[320px] items-center rounded-2xl border border-slate-200 bg-white px-4 py-2 shadow-xs">
                            <img
                              src={brand.logo_url}
                              alt={brand.name}
                              className="h-full w-auto max-w-full object-contain"
                            />
                          </div>
                        ) : (
                          <div
                            className="flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-md"
                            style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}
                          >
                            {idx === 0 ? (
                              <Sparkles className="h-8 w-8" />
                            ) : (
                              <GraduationCap className="h-8 w-8" />
                            )}
                          </div>
                        )}
                        <div>
                          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                            {brand.category}
                          </div>
                          <h2 className="text-3xl font-extrabold text-[#0B1224]">{brand.name}</h2>
                        </div>
                      </div>

                      {brand.tagline && (
                        <div className="mt-5 text-lg font-bold" style={{ color: c1 }}>
                          {brand.tagline}
                        </div>
                      )}

                      <p className="mt-3 text-base leading-relaxed text-slate-600">
                        {brand.short_description}
                      </p>
                      {brand.full_description && (
                        <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
                          {brand.full_description}
                        </p>
                      )}

                      {brand.website_url && (
                        <div className="mt-7">
                          <a
                            href={brand.website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-md transition-transform hover:-translate-y-0.5"
                            style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}
                          >
                            {brand.cta_label || `Explore ${brand.name}`}
                            <ArrowUpRight className="h-4 w-4" />
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-5">
                      <div className="rounded-2xl border border-slate-200/80 bg-[#F9FBFD] p-6">
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">
                          Core Offerings &amp; Focus Areas
                        </div>
                        <ul className="space-y-3">
                          {features.map((feat) => (
                            <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-700">
                              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: c1 }} />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </BorderBeamCard>
              </div>
            );
          })}
        </div>
      </section>

      <ContactCTA settings={settings} />
    </>
  );
}
