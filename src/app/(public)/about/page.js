import {
  ShieldCheck,
  Sparkles,
  GraduationCap,
  Eye,
  Award,
  BookOpen,
  Handshake,
  Target,
  Compass,
  Quote,
  Mail,
} from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';
import CorporateCredentials from '@/components/home/CorporateCredentials';
import ContactCTA from '@/components/home/ContactCTA';
import { CORE_VALUES } from '@/lib/constants';
import { getSiteSettings, getPageSections, getLeadership } from '@/lib/cms';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'About Us',
  description:
    'Learn about Growhys Innovations Private Limited — our story, vision, mission, core values, corporate governance, and leadership.',
};

const VALUE_ICONS = {
  ShieldCheck,
  Sparkles,
  GraduationCap,
  Eye,
  Award,
  BookOpen,
  Handshake,
};

export default async function AboutPage() {
  const [settings, sections, leaders] = await Promise.all([
    getSiteSettings(),
    getPageSections('about'),
    getLeadership(),
  ]);

  const story = sections.story;
  const vision = sections.vision;
  const mission = sections.mission;
  const philosophy = sections.philosophy;

  return (
    <>
      {/* Page Hero */}
      <section className="relative overflow-hidden bg-white border-b border-slate-100 py-16 lg:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 corporate-grid opacity-60" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="About Growhys Innovations"
            title="A Corporate Parent Organization Dedicated to Education & Career Enablement"
            description={
              story?.subtitle ||
              'Growhys Innovations Private Limited operates across Education Technology, Online Education Marketing, Student Counseling, Skill Development, Training, and Career Enablement.'
            }
          />
          <div className="mt-10 max-w-3xl text-base leading-relaxed text-slate-600 space-y-4">
            <p>
              {story?.body ||
                'Growhys Innovations Private Limited was incorporated in 2025 with a clear conviction: students and institutions deserve better alignment. Through dedicated digital platforms, ethical counseling frameworks, and mentor-led skill programs, we are creating an ecosystem where academic discovery and employability reinforce each other.'}
            </p>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-16 lg:py-24 bg-[#F7F9FC] border-b border-slate-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0052FF]/10 text-[#0052FF]">
                <Compass className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-2xl font-bold text-[#0B1224]">
                {vision?.title || 'Our Vision'}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                {vision?.body ||
                  'To create an integrated education and career ecosystem that empowers individuals through accessible education, relevant skills and meaningful career opportunities.'}
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E11D8F]/10 text-[#E11D8F]">
                <Target className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-2xl font-bold text-[#0B1224]">
                {mission?.title || 'Our Mission'}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                {mission?.body ||
                  'To bridge the gap between education and employability by connecting students with suitable academic programs, professional training, mentorship and career development opportunities.'}
              </p>
            </div>
          </div>

          {/* Business Philosophy */}
          <div className="mt-8 rounded-3xl bg-[#0B1224] p-8 sm:p-10 text-white">
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0EA5E9]">
              Business Philosophy
            </div>
            <h3 className="mt-2 text-2xl sm:text-3xl font-bold">
              {philosophy?.subtitle || 'Long-term credibility over short-term volume.'}
            </h3>
            <p className="mt-3 max-w-3xl text-sm sm:text-base leading-relaxed text-slate-300">
              {philosophy?.body ||
                'We operate as a structured corporate partner—focused on compliant education outreach, honest student guidance, measurable institutional support, and practical training that holds real value in the workplace.'}
            </p>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Core Values"
            title="Principles That Guide Every Decision"
            description="Our corporate culture is anchored in integrity, transparency, and unwavering focus on student and partner success."
            align="center"
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {CORE_VALUES.map((val, i) => {
              const Icon = VALUE_ICONS[val.icon] || ShieldCheck;
              const colors = ['#0052FF', '#6D28D9', '#E11D8F', '#FF6B00', '#0EA5E9', '#7C3AED', '#0B1224'];
              return (
                <div
                  key={val.title}
                  className="rounded-2xl border border-slate-200/80 bg-[#F9FBFD] p-6 hover:bg-white hover:shadow-md transition-all"
                >
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: colors[i % colors.length] }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#0B1224]">{val.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{val.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section id="leadership" className="py-16 lg:py-24 bg-[#F7F9FC] border-t border-slate-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Leadership"
            title="Executive Leadership"
            description="Guiding Growhys Innovations Private Limited with disciplined governance and student-first vision."
          />

          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {leaders.map((leader) => (
              <div
                key={leader.id || leader.full_name}
                className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm md:col-span-2 lg:col-span-2"
              >
                <div className="grid sm:grid-cols-12 h-full">
                  <div className="sm:col-span-4 bg-gradient-to-br from-[#0B1224] via-[#13203C] to-[#0052FF]/80 flex items-center justify-center p-8">
                    {leader.photo_url ? (
                      <img
                        src={leader.photo_url}
                        alt={leader.full_name}
                        className="h-44 w-44 rounded-2xl object-cover border-2 border-white/20 shadow-lg"
                      />
                    ) : (
                      <div className="h-36 w-36 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-sm flex items-center justify-center text-white font-display text-4xl font-extrabold">
                        {leader.full_name?.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                    )}
                  </div>
                  <div className="sm:col-span-8 p-7 sm:p-8 flex flex-col justify-center">
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0052FF]">
                      {leader.designation}
                    </div>
                    <h3 className="mt-1 text-2xl font-extrabold text-[#0B1224]">
                      {leader.full_name}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
                      {leader.short_bio}
                    </p>
                    {leader.philosophy && (
                      <blockquote className="mt-5 rounded-xl bg-slate-50 border-l-4 border-[#6D28D9] p-4 text-sm italic text-slate-700 flex items-start gap-2">
                        <Quote className="h-4 w-4 text-[#6D28D9] shrink-0 mt-0.5" />
                        <span>{leader.philosophy}</span>
                      </blockquote>
                    )}
                    {leader.email && (
                      <div className="mt-5">
                        <a
                          href={`mailto:${leader.email}`}
                          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#0052FF]"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          {leader.email}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CorporateCredentials settings={settings} />
      <ContactCTA settings={settings} />
    </>
  );
}
