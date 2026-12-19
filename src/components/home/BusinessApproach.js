import { Users, Building2, Compass, Wrench, Briefcase } from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';
import Reveal from '@/components/ui/Reveal';

const STEPS = [
  {
    step: '01',
    title: 'Universities & Partners',
    desc: 'We align with accredited universities and academic providers to present verified online programs accurately.',
    icon: Building2,
    color: '#0052FF',
  },
  {
    step: '02',
    title: 'Digital Discovery',
    desc: 'Targeted outreach and Compare Degree help prospective students discover and evaluate programs clearly.',
    icon: Compass,
    color: '#6D28D9',
  },
  {
    step: '03',
    title: 'Structured Counseling',
    desc: 'Dedicated counselors clarify fees, eligibility, curriculum, and admission timelines with transparency.',
    icon: Users,
    color: '#E11D8F',
  },
  {
    step: '04',
    title: 'Mentored Upskilling',
    desc: 'Through Hyskilled, learners gain practical project experience and industry-aligned capabilities.',
    icon: Wrench,
    color: '#FF6B00',
  },
  {
    step: '05',
    title: 'Career Opportunities',
    desc: 'Employability support, interview readiness, and industry alignment convert learning into opportunity.',
    icon: Briefcase,
    color: '#0EA5E9',
  },
];

export default function BusinessApproach() {
  return (
    <section className="py-20 lg:py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Our Business Approach"
          title="Connecting Students, Universities, Mentors & Industry"
          description="A structured operating model where every touchpoint contributes to informed academic decisions and workplace readiness."
          align="center"
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.step} delay={idx * 0.06}>
                <div className="relative h-full rounded-2xl border border-slate-200/80 bg-white p-5 hover:border-slate-300 hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
                      style={{ backgroundColor: item.color }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-400">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#0B1224]">{item.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
