'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import ShimmerButton from '@/components/ui/ShimmerButton';
import BorderBeamCard from '@/components/ui/BorderBeam';

export default function HeroSection({ hero, settings, brands = [] }) {
  const eyebrow = hero?.extra_json?.eyebrow || 'Parent Organization • EdTech & Skill Ecosystem';
  const title = hero?.title || 'Building Opportunities Through Education, Technology & Skills.';
  const subtitle =
    hero?.subtitle ||
    'Growhys Innovations Private Limited connects students, universities, and industry expectations through technology-enabled discovery, transparent admission guidance, and practical skill development.';
  const primaryLabel = hero?.cta_label || 'Explore Our Brands';
  const primaryHref = hero?.cta_href || '/brands';
  const secondaryLabel = hero?.extra_json?.secondary_cta_label || 'Get in Touch';
  const secondaryHref = hero?.extra_json?.secondary_cta_href || '/contact';

  return (
    <section className="relative overflow-hidden bg-white border-b border-slate-100">
      {/* Subtle architectural corporate grid + restrained logo-derived aura */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 corporate-grid opacity-70" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-6rem] h-[440px] w-[440px] rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #0052FF 0%, #6D28D9 50%, transparent 72%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-6rem] left-[18%] h-[300px] w-[300px] rounded-full opacity-15 blur-3xl"
        style={{ background: 'radial-gradient(circle, #E11D8F 0%, #FF6B00 60%, transparent 75%)' }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left Editorial Copy */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-[#0B1224] shadow-xs"
            >
              <span className="h-2 w-2 rounded-full growhys-gradient-bg" />
              {eyebrow}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06 }}
              className="mt-6 text-4xl sm:text-5xl lg:text-[58px] font-extrabold tracking-tight text-[#0B1224] leading-[1.08]"
            >
              Building Opportunities Through{' '}
              <span className="growhys-gradient-text">Education, Technology</span> &amp; Skills.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-slate-600"
            >
              {subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <ShimmerButton href={primaryHref} variant="primary">
                {primaryLabel}
                <ArrowRight className="h-4 w-4" />
              </ShimmerButton>
              <ShimmerButton href={secondaryHref} variant="outline">
                {secondaryLabel}
              </ShimmerButton>
            </motion.div>

            {/* Verified Corporate Trust Strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.28 }}
              className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-slate-200/80 pt-6 text-xs text-slate-600"
            >
              <span className="inline-flex items-center gap-1.5 font-medium text-[#0B1224]">
                <ShieldCheck className="h-4 w-4 text-[#0052FF]" />
                CIN: <span className="font-mono">{settings?.cin || 'U85220UP2025PTC228032'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                GST Registered
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                IEC Registered
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                MSME Registered
              </span>
            </motion.div>
          </div>

          {/* Right Ecosystem Showcase Card (Logo-harmonized) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.14 }}
            className="lg:col-span-5"
          >
            <BorderBeamCard
              className="shadow-[0_24px_70px_-24px_rgba(11,18,36,0.18)]"
              innerClassName="p-6 sm:p-7"
            >
              <div className="flex items-center justify-between pb-5 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
                    <img
                      src={settings?.logo_url || '/images/growhys-logo.jpg'}
                      alt="Growhys Innovations"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#0B1224]">Growhys Ecosystem</div>
                    <div className="text-xs text-slate-500">Parent Organization Architecture</div>
                  </div>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                  Group
                </span>
              </div>

              {/* Operating Brands Preview */}
              <div className="mt-5 space-y-3">
                {brands.slice(0, 2).map((brand, idx) => (
                  <Link
                    key={brand.slug}
                    href={`/brands#${brand.slug}`}
                    className="group flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 hover:bg-white hover:border-slate-300 hover:shadow-sm transition-all"
                  >
                    {brand.logo_url ? (
                      <div className="flex h-11 w-28 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-2 py-1 shadow-xs">
                        <img
                          src={brand.logo_url}
                          alt={brand.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    ) : (
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
                        style={{
                          background: `linear-gradient(135deg, ${brand.accent_color || (idx === 0 ? '#C8102E' : '#991B1B')}, ${brand.secondary_color || (idx === 0 ? '#881337' : '#DC2626')})`,
                        }}
                      >
                        {idx === 0 ? <Sparkles className="h-5 w-5" /> : <GraduationCap className="h-5 w-5" />}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#0B1224]">{brand.name}</span>
                        <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-[#0052FF] transition-colors" />
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-slate-600">{brand.tagline}</p>
                      <p className="mt-1 text-xs text-slate-500 line-clamp-2">{brand.category}</p>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Growth Pillar Indicators echoing the logo bars */}
              <div className="mt-5 rounded-xl bg-[#0B1224] p-4 text-white">
                <div className="flex items-center justify-between text-xs text-slate-300 mb-3">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Building2 className="h-3.5 w-3.5 text-[#0EA5E9]" />
                    Integrated Value Chain
                  </span>
                  <span className="text-[11px] text-slate-400">4 Core Pillars</span>
                </div>
                <div className="grid grid-cols-4 gap-2 items-end h-12">
                  {[
                    { label: 'Discovery', h: 'h-6', color: '#0052FF' },
                    { label: 'Guidance', h: 'h-8', color: '#6D28D9' },
                    { label: 'Skills', h: 'h-10', color: '#E11D8F' },
                    { label: 'Careers', h: 'h-12', color: '#FF6B00' },
                  ].map((bar) => (
                    <div key={bar.label} className="flex flex-col items-center gap-1.5">
                      <div
                        className={`w-full ${bar.h} rounded-t-md opacity-90`}
                        style={{ backgroundColor: bar.color }}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-2 grid grid-cols-4 gap-2 text-center text-[10px] font-medium text-slate-400">
                  <span>Discovery</span>
                  <span>Guidance</span>
                  <span>Skills</span>
                  <span>Careers</span>
                </div>
              </div>
            </BorderBeamCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
