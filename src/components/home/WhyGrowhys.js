import {
  UserCheck,
  Users,
  Cpu,
  Network,
  Wrench,
  Target,
} from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';
import Reveal from '@/components/ui/Reveal';

const REASONS = [
  { title: 'Student-Centric Approach', desc: 'Guidance aligned with individual goals, eligibility, and long-term career clarity.', icon: UserCheck, color: '#0052FF' },
  { title: 'Experienced Counseling Professionals', desc: 'Structured advisory processes focused on transparency and accurate program comparisons.', icon: Users, color: '#6D28D9' },
  { title: 'Technology-Driven Education Solutions', desc: 'Modern digital platforms, analytics, and AI-enabled learning workflows.', icon: Cpu, color: '#E11D8F' },
  { title: 'University Collaboration Network', desc: 'Dedicated partner coordination for online undergraduate and postgraduate education.', icon: Network, color: '#FF6B00' },
  { title: 'Practical Skill Development', desc: 'Hands-on training, live mentorship, and projects delivered via Hyskilled.', icon: Wrench, color: '#0EA5E9' },
  { title: 'Career-Focused Learning Ecosystem', desc: 'Integrated employability support bridging academic study with workplace readiness.', icon: Target, color: '#7C3AED' },
];

export default function WhyGrowhys() {
  return (
    <section className="py-20 lg:py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Why Growhys"
          title="Built for Credibility, Clarity & Career Outcomes"
          description="What differentiates Growhys Innovations Private Limited as an education technology partner and parent organization."
          align="center"
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {REASONS.map((r, i) => {
            const Icon = r.icon;
            return (
              <Reveal key={r.title} delay={i * 0.04}>
                <div className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-[#F9FBFD] p-5 hover:bg-white hover:border-slate-300 transition-all h-full">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: r.color }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#0B1224]">{r.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{r.desc}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
