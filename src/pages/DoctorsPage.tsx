import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShieldCheck, ArrowRight, Clock, RotateCcw } from 'lucide-react';
import { SAMPLE_DOCTORS } from '../data/catalog';
import { SmartImage } from '../components/SmartImage';

const SPECIALTIES = ['All', ...Array.from(new Set(SAMPLE_DOCTORS.map((d) => d.specialty)))];

export const DoctorsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('All');
  const [sortBy, setSortBy] = useState<'availability' | 'experience' | 'fee'>('availability');

  const hasActiveFilters = search.trim() !== '' || specialty !== 'All';

  const filteredDoctors = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = SAMPLE_DOCTORS.filter((d) => {
      const matchesSpec = specialty === 'All' || d.specialty === specialty;
      const matchesSearch =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.specialty.toLowerCase().includes(q) ||
        d.location.toLowerCase().includes(q) ||
        d.qualifications.toLowerCase().includes(q) ||
        d.languages.some((l) => l.toLowerCase().includes(q));
      return matchesSpec && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'availability') {
        if (a.status === b.status) return b.experienceYears - a.experienceYears;
        return a.status === 'online' ? -1 : 1;
      }
      if (sortBy === 'experience') return b.experienceYears - a.experienceYears;
      return a.fee - b.fee;
    });
  }, [search, specialty, sortBy]);

  return (
    <div className="w-full">
      <section className="hero-mesh border-b border-slate-200/70">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <p className="text-sm font-semibold text-[#1557B8]">Sample Doctor Directory</p>
          <h1
            className="mt-2 font-display font-bold text-[#17243A] tracking-tight"
            style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)' }}
          >
            Find Doctors
          </h1>
          <p className="mt-3 text-[15.5px] text-slate-600 max-w-2xl leading-relaxed">
            Browse demonstration physician profiles below by specialisation, language, availability, or experience. These are clearly labelled sample doctors until verified practitioners are onboarded.
          </p>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {/* Controls */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, specialty, city, or language..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1557B8]/25 focus:border-[#1557B8]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter by specialisation"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#17243A] focus:outline-none focus:border-[#1557B8]"
            >
              {SPECIALTIES.map((spec) => (
                <option key={spec} value={spec}>
                  {spec === 'All' ? 'All Specialisations' : spec}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort doctors"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'availability' | 'experience' | 'fee')}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#17243A] focus:outline-none focus:border-[#1557B8]"
            >
              <option value="availability">Sort: Availability first</option>
              <option value="experience">Sort: Most experience</option>
              <option value="fee">Sort: Lowest fee</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSpecialty('All');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#1557B8] hover:bg-[#1557B8]/10 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        <p className="text-xs text-slate-500">
          Showing {filteredDoctors.length} sample doctor profiles · Verification status indicates demo placeholder verification only
        </p>

        {/* Grid */}
        {filteredDoctors.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <p className="font-display font-semibold text-[#17243A]">No matching sample doctors found.</p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSpecialty('All');
              }}
              className="mt-3 text-sm font-semibold text-[#1557B8] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDoctors.map((doc) => (
              <article
                key={doc.id}
                className="card-lift bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start gap-4">
                    {doc.image ? (
                      <SmartImage
                        src={doc.image}
                        alt={`Portrait of ${doc.name}`}
                        fallbackLabel={doc.initials}
                        className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-slate-200"
                      />
                    ) : (
                      <div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center font-display font-bold text-white text-lg shrink-0"
                        style={{ backgroundColor: doc.accentColor }}
                        aria-hidden="true"
                      >
                        {doc.initials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h2 className="font-display font-bold text-lg text-[#17243A] leading-tight">
                        {doc.name}
                      </h2>
                      <p className="text-sm font-medium text-[#1557B8] mt-0.5">{doc.specialty}</p>
                      <p className="text-xs text-slate-500 mt-1">{doc.qualifications}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                    <span className="font-mono-tabular">{doc.experienceYears} yrs exp</span>
                    <span aria-hidden="true">·</span>
                    <span>{doc.location}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[#3F8022] font-medium">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Sample Verified
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    Languages: {doc.languages.join(', ')}
                  </p>

                  <div className="mt-3 flex items-center gap-2 text-xs">
                    <span
                      className={`font-semibold ${
                        doc.status === 'online' ? 'text-[#3F8022]' : 'text-slate-500'
                      }`}
                    >
                      {doc.status === 'online' ? 'Online' : 'Offline'}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="inline-flex items-center gap-1 text-slate-600">
                      <Clock className="w-3 h-3" />
                      {doc.nextAvailable}
                    </span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-slate-500">Consultation fee</p>
                    <p className="font-mono-tabular font-semibold text-[#17243A] text-base">₹{doc.fee}</p>
                  </div>
                  <Link
                    to={`/doctors/${doc.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1557B8] hover:bg-[#10469A] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    View & Book
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
