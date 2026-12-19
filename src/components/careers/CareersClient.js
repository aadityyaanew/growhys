'use client';

import { useState, useMemo } from 'react';
import {
  Briefcase,
  GraduationCap,
  MapPin,
  Clock,
  Users,
  Calendar,
  ArrowRight,
  Search,
} from 'lucide-react';
import Badge from '@/components/ui/Badge';
import ApplicationModal from '@/components/careers/ApplicationModal';
import { INTERNSHIP_DEPARTMENTS } from '@/lib/constants';
import { formatDate } from '@/lib/utils';

export default function CareersClient({ jobs = [] }) {
  const [activeTab, setActiveTab] = useState('jobs');
  const [search, setSearch] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const filtered = useMemo(() => {
    const typeFilter = activeTab === 'internships' ? 'internship' : 'job';
    return jobs.filter((j) => {
      if (j.listing_type !== typeFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        j.title?.toLowerCase().includes(q) ||
        j.department?.toLowerCase().includes(q) ||
        j.location?.toLowerCase().includes(q)
      );
    });
  }, [jobs, activeTab, search]);

  function openApply(job = null) {
    setSelectedJob(job);
    setModalOpen(true);
  }

  return (
    <div>
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab('jobs')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'jobs'
                ? 'bg-[#0B1224] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#0B1224]'
            }`}
          >
            <Briefcase className="h-4 w-4" />
            Job Openings
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('internships')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'internships'
                ? 'bg-[#6D28D9] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#0B1224]'
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            Internships
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role, department..."
              className="rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2 text-sm text-[#0B1224] placeholder:text-slate-400 focus:border-[#0052FF] focus:outline-none w-60"
            />
          </div>
          <button
            type="button"
            onClick={() => openApply(null)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#0052FF] bg-[#0052FF]/5 px-4 py-2 text-sm font-semibold text-[#0052FF] hover:bg-[#0052FF] hover:text-white transition-colors cursor-pointer"
          >
            General Application
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Listings */}
      {filtered.length > 0 ? (
        <div className="space-y-5">
          {filtered.map((job) => (
            <div
              key={job.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs hover:border-slate-300 hover:shadow-md transition-all"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <Badge tone={job.listing_type === 'internship' ? 'violet' : 'blue'}>
                      {job.listing_type === 'internship' ? 'Internship' : job.employment_type}
                    </Badge>
                    <Badge tone="neutral">{job.department}</Badge>
                    <Badge tone="emerald">{job.work_mode}</Badge>
                  </div>
                  <h3 className="text-xl font-bold text-[#0B1224]">{job.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    {job.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {job.location}
                    </span>
                    {job.experience_required && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {job.experience_required}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      {job.openings_count} opening{job.openings_count > 1 ? 's' : ''}
                    </span>
                    {job.deadline && (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        Deadline: {formatDate(job.deadline)}
                      </span>
                    )}
                  </div>

                  {(job.responsibilities || job.required_skills || job.qualifications) && (
                    <details className="mt-4 text-sm text-slate-600">
                      <summary className="cursor-pointer font-semibold text-[#0052FF] hover:underline">
                        View responsibilities, skills &amp; qualifications
                      </summary>
                      <div className="mt-3 grid gap-4 sm:grid-cols-3 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed">
                        {job.responsibilities && (
                          <div>
                            <div className="font-bold text-[#0B1224] mb-1">Responsibilities</div>
                            <div className="whitespace-pre-line">{job.responsibilities}</div>
                          </div>
                        )}
                        {job.required_skills && (
                          <div>
                            <div className="font-bold text-[#0B1224] mb-1">Required Skills</div>
                            <div className="whitespace-pre-line">{job.required_skills}</div>
                          </div>
                        )}
                        {job.qualifications && (
                          <div>
                            <div className="font-bold text-[#0B1224] mb-1">Qualifications</div>
                            <div className="whitespace-pre-line">{job.qualifications}</div>
                          </div>
                        )}
                      </div>
                    </details>
                  )}
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={() => openApply(job)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1224] px-6 py-3 text-sm font-semibold text-white hover:bg-[#13203C] transition-colors w-full lg:w-auto cursor-pointer"
                  >
                    Apply Now
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            {activeTab === 'internships' ? <GraduationCap className="h-6 w-6" /> : <Briefcase className="h-6 w-6" />}
          </div>
          <h3 className="mt-4 text-lg font-bold text-[#0B1224]">
            No active {activeTab === 'internships' ? 'internship' : 'job'} listings published yet
          </h3>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
            Our HR team updates vacancies directly through the Admin CMS. You can still submit a general application and we’ll keep your profile on record.
          </p>
          <button
            type="button"
            onClick={() => openApply(null)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B1224] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#13203C] cursor-pointer"
          >
            Submit General Application
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Internship Department Tracks */}
      <div className="mt-16 rounded-3xl border border-slate-200/80 bg-white p-7 sm:p-9">
        <h3 className="text-xl font-bold text-[#0B1224]">Internship Focus Departments</h3>
        <p className="mt-1.5 text-sm text-slate-600">
          Students and freshers may apply for internships across these core corporate and education operations tracks:
        </p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          {INTERNSHIP_DEPARTMENTS.map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => openApply({
                id: null,
                title: `${dept} Intern`,
                department: dept,
                listing_type: 'internship',
                location: 'Hybrid / Remote',
                work_mode: 'Hybrid',
              })}
              className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:border-[#6D28D9] hover:bg-[#6D28D9]/5 hover:text-[#6D28D9] transition-colors cursor-pointer"
            >
              {dept}
            </button>
          ))}
        </div>
      </div>

      <ApplicationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        job={selectedJob}
        defaultType={activeTab === 'internships' ? 'internship' : 'job'}
      />
    </div>
  );
}
