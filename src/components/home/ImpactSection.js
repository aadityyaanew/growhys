import { ShieldCheck } from 'lucide-react';
import AnimatedCounter from '@/components/ui/AnimatedCounter';
import SectionHeading from '@/components/ui/SectionHeading';

export default function ImpactSection({ metrics = [] }) {
  const hasVerified = metrics.some((m) => m.is_verified && m.value_number !== null);

  return (
    <section className="relative py-20 lg:py-24 bg-[#060B18] text-white overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/4 h-72 w-72 rounded-full bg-[#0052FF]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-[#E11D8F]/12 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Our Impact"
          title="Verified Organizational Milestones"
          description="We publish only administrator-verified metrics. No inflated or estimated statistics."
          align="center"
          dark
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((m) => {
            const verified = Boolean(m.is_verified) && m.value_number !== null && m.value_number !== '';
            return (
              <div
                key={m.metric_key}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm text-center"
              >
                <div className="font-display text-4xl font-extrabold tracking-tight text-white">
                  {verified ? (
                    <AnimatedCounter value={Number(m.value_number)} suffix={m.suffix || '+'} />
                  ) : (
                    <span className="text-2xl font-bold text-slate-300">Updating Soon</span>
                  )}
                </div>
                <div className="mt-2.5 text-sm font-semibold text-white">{m.label}</div>
                <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{m.description}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>
            {hasVerified
              ? 'Displayed figures are verified and maintained through the Growhys Admin CMS.'
              : 'Verified impact counters are managed by the administrator in the Growhys CMS and published once audited.'}
          </span>
        </div>
      </div>
    </section>
  );
}
