import SectionHeading from '@/components/ui/SectionHeading';
import CareersClient from '@/components/careers/CareersClient';
import { getActiveJobs } from '@/lib/cms';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Careers & Internships',
  description:
    'Join Growhys Innovations Private Limited. Explore full-time jobs and internship opportunities across education technology, counseling, digital marketing, HR, and web development.',
};

export default async function CareersPage() {
  const jobs = await getActiveJobs({ limit: 100 });

  return (
    <>
      <section className="relative overflow-hidden bg-white border-b border-slate-100 py-16 lg:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 corporate-grid opacity-60" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Careers at Growhys"
            title="Work With Us. Grow With Innovation."
            description="Learn, contribute, and build your career inside an education technology and skill development organization shaping opportunities across India."
          />
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-[#F7F9FC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <CareersClient jobs={jobs} />
        </div>
      </section>
    </>
  );
}
