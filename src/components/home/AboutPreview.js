import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';

export default function AboutPreview({ section, settings }) {
  return (
    <section className="py-20 lg:py-24 bg-[#F7F9FC] border-b border-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-6">
            <SectionHeading
              eyebrow="About Growhys"
              title={
                section?.title ||
                'An Integrated Corporate Ecosystem for Learning & Employability'
              }
              description={
                section?.subtitle ||
                'Growhys Innovations Private Limited operates at the intersection of online higher education, digital outreach, student counseling, and professional upskilling.'
              }
            />
            <p className="mt-5 text-sm sm:text-base leading-relaxed text-slate-600">
              {section?.body ||
                'As the parent organization behind Hyskilled and Compare Degree, we partner with universities, academic providers, and mentors to build clear, transparent pathways from education to meaningful career outcomes.'}
            </p>
            <div className="mt-7">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0052FF] hover:text-[#0040CC] transition-colors"
              >
                Explore our story, vision &amp; leadership
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-6">
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  title: 'Business Philosophy',
                  desc: 'Long-term institutional trust built on transparent communication, ethical outreach, and measurable learner clarity.',
                  accent: '#0052FF',
                },
                {
                  title: 'Career Commitment',
                  desc: 'Every platform and counseling process is oriented toward employability, relevant skills, and informed choices.',
                  accent: '#6D28D9',
                },
                {
                  title: 'Parent Organization',
                  desc: 'Structured corporate governance backing operating brands Hyskilled and Compare Degree.',
                  accent: '#E11D8F',
                },
                {
                  title: 'Corporate Governance',
                  desc: `Registered Private Limited Company led by Managing Director ${settings?.managing_director || 'Sanjeev Kumar'}.`,
                  accent: '#FF6B00',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:border-slate-300 transition-colors"
                >
                  <div
                    className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-lg text-white"
                    style={{ backgroundColor: item.accent }}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <h3 className="text-base font-bold text-[#0B1224]">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
