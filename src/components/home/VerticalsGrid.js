'use client';

import Link from 'next/link';
import {
  TrendingUp,
  Building2,
  Compass,
  Cpu,
  Briefcase,
  Globe,
  Layers,
  ArrowUpRight,
} from 'lucide-react';
import SpotlightCard from '@/components/ui/SpotlightCard';
import SectionHeading from '@/components/ui/SectionHeading';
import Reveal from '@/components/ui/Reveal';

const ICON_MAP = {
  TrendingUp,
  Building2,
  Compass,
  Cpu,
  Briefcase,
  Globe,
  Layers,
};

export default function VerticalsGrid({ verticals = [] }) {
  return (
    <section className="py-20 lg:py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <SectionHeading
            eyebrow="What We Do"
            title="Core Business Verticals"
            description="Six interconnected operating pillars connecting universities, education partners, and learners across India."
          />
          <Link
            href="/verticals"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1224] hover:text-[#0052FF] transition-colors shrink-0"
          >
            View all verticals
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {verticals.map((v, idx) => {
            const Icon = ICON_MAP[v.icon_name] || Layers;
            const accent = v.accent_color || '#0052FF';
            return (
              <Reveal key={v.slug || idx} delay={idx * 0.05}>
                <SpotlightCard
                  className="h-full p-6"
                  spotlightColor={`${accent}14`}
                >
                  <div className="flex items-start justify-between">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-xs"
                      style={{ backgroundColor: accent }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-medium text-slate-400">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#0B1224] leading-snug">
                    {v.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {v.short_description}
                  </p>
                  <Link
                    href={`/verticals#${v.slug}`}
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1224] hover:text-[#0052FF] transition-colors"
                  >
                    Learn more
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
