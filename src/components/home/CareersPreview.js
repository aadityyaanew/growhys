import Link from 'next/link';
import { Briefcase, GraduationCap, MapPin, ArrowRight } from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';
import Badge from '@/components/ui/Badge';

export default function CareersPreview({ jobs = [] }) {
  return (
    <section className="py-20 lg:py-24 bg-[#F7F9FC] border-y border-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Career Opportunities"
            title="Build Your Career With Growhys"
            description="Explore current full-time openings and structured internship programs across marketing, counseling, operations, HR, design, and technology."
          />
          <Link
            href="/careers"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B1224] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#13203C] transition-colors shrink-0"
          >
            Visit Careers Portal
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {jobs.length > 0 ? (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {jobs.slice(0, 3).map((job) => (
              <Link
                key={job.id}
                href="/careers"
                className="group rounded-2xl border border-slate-200/80 bg-white p-6 hover:border-[#0052FF]/40 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={job.listing_type === 'internship' ? 'violet' : 'blue'}>
                    {job.listing_type === 'internship' ? 'Internship' : 'Full-Time Role'}
                  </Badge>
                  <span className="text-xs text-slate-500">{job.work_mode}</span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#0B1224] group-hover:text-[#0052FF] transition-colors">
                  {job.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-slate-500">{job.department}</p>
                <div className="mt-4 flex items-center gap-2 text-xs text-slate-600">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {job.location}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0052FF]/10 text-[#0052FF]">
                <Briefcase className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#0B1224]">Full-Time Careers</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                New openings are published dynamically by our HR team. Browse current roles or submit your profile for upcoming opportunities.
              </p>
              <Link
                href="/careers?tab=jobs"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0052FF] hover:underline"
              >
                Explore Job Openings →
              </Link>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6D28D9]/10 text-[#6D28D9]">
                <GraduationCap className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#0B1224]">Internship Programs</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Hands-on internships for students and freshers across Digital Marketing, Counseling, HR, Design, Web Development, Content, and Operations.
              </p>
              <Link
                href="/careers?tab=internships"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#6D28D9] hover:underline"
              >
                Explore Internships →
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
