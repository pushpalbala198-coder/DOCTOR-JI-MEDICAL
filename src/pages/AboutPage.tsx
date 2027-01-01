import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Target, Globe2, HeartHandshake } from 'lucide-react';
import { SmartImage } from '../components/SmartImage';

const REMOTE_IMG = '/src/assets/images/remote_telemedicine_1797942230790.jpg';

const FUTURE_GOALS = [
  {
    index: '01',
    title: 'Regional language expansion',
    text: 'Extend conversational health education beyond English and Hindi into more Indian languages for rural clarity.',
  },
  {
    index: '02',
    title: 'Verified clinic & pharmacy network',
    text: 'Onboard licensed physicians and accredited local pharmacies so sample directories transition to live services.',
  },
  {
    index: '03',
    title: 'Low-bandwidth mobile access',
    text: 'Keep emergency first-aid guides and saved health tips lightweight and dependable in remote areas.',
  },
  {
    index: '04',
    title: 'Preventive community outreach',
    text: 'Partner with schools and village health workers to share reliable everyday wellness education.',
  },
];

export const AboutPage: React.FC = () => {
  return (
    <div className="w-full">
      <section className="hero-mesh border-b border-slate-200/70">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-[#1557B8]">About DOCTOR-JI MEDICAL</p>
            <h1
              className="mt-3 font-display font-bold text-[#17243A] tracking-tight leading-[1.1]"
              style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.25rem)', textWrap: 'balance' }}
            >
              Bridging everyday health questions and accessible medical care.
            </h1>
            <p className="mt-5 text-[17px] text-slate-600 leading-relaxed">
              Our mission is to make healthcare more accessible by connecting people with technology-enabled medical information, professional doctors and convenient healthcare services.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8">
            <span className="w-11 h-11 rounded-xl bg-[#1557B8]/10 text-[#1557B8] flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-bold text-[#17243A]">Our Vision</h2>
            <p className="mt-3 text-[15px] text-slate-600 leading-relaxed">
              A world where distance, language barriers, or late-night uncertainty never stop a family from understanding their health, finding a qualified doctor, or reaching emergency help in time.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-8">
            <span className="w-11 h-11 rounded-xl bg-[#65B83D]/15 text-[#3F8022] flex items-center justify-center">
              <Target className="w-5 h-5" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-bold text-[#17243A]">Our Mission</h2>
            <p className="mt-3 text-[15px] text-slate-600 leading-relaxed">
              Combine responsible AI-powered education, straightforward doctor discovery, packaging recognition, pharmacy convenience, and emergency guidance inside one clear, human-centered platform.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white border-y border-slate-200/80">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <p className="text-sm font-semibold text-[#3F8022]">Reaching Remote Communities</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#17243A] tracking-tight" style={{ textWrap: 'balance' }}>
                Designed for people far from major hospitals.
              </h2>
              <p className="mt-4 text-[15px] text-slate-600 leading-relaxed">
                Many households in smaller towns and rural regions rely on long travel just to ask an initial medical question or locate emergency instructions. DOCTOR-JI focuses on plain language, bilingual English/Hindi support, mobile-first screens, and direct access to India’s national emergency number 112.
              </p>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#F5F8FC]">
                  <Globe2 className="w-5 h-5 text-[#1557B8]" />
                  <h3 className="mt-2 font-display font-semibold text-[#17243A] text-sm">Bilingual Guidance</h3>
                  <p className="mt-1 text-xs text-slate-600">Switch AI conversations cleanly between English and Hindi.</p>
                </div>
                <div className="p-4 rounded-xl bg-[#F5F8FC]">
                  <HeartHandshake className="w-5 h-5 text-[#3F8022]" />
                  <h3 className="mt-2 font-display font-semibold text-[#17243A] text-sm">Safety First</h3>
                  <p className="mt-1 text-xs text-slate-600">Never claims to diagnose or replace licensed doctors.</p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden border border-slate-200/80 shadow-md aspect-[16/10] bg-slate-100">
                <SmartImage
                  src={REMOTE_IMG}
                  alt="Remote family connecting with healthcare support via smartphone"
                  fallbackLabel="Remote Care"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-[#1557B8]">Problems & Our Solution</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-[#17243A]">Why DOCTOR-JI?</h2>
          <p className="mt-3 text-[15px] text-slate-600 leading-relaxed">
            Instead of forcing patients to jump between confusing search results, unverified social posts, and scattered phone numbers, DOCTOR-JI organizes six core healthcare tasks in one calm workspace: AI Health Assistant, Online Doctor Consultation, Medicine Scanner, Medicine Ordering, Emergency Assistance, and Daily Health Tips.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {FUTURE_GOALS.map((goal) => (
            <div key={goal.index} className="bg-white rounded-2xl border border-slate-200/80 p-6">
              <span className="font-mono-tabular text-xs font-semibold text-[#1557B8]">{goal.index}</span>
              <h3 className="mt-3 font-display font-semibold text-base text-[#17243A]">{goal.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{goal.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 bg-[#1557B8] text-white rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">Ready to explore DOCTOR-JI?</h2>
            <p className="mt-2 text-sm text-blue-100 leading-relaxed">
              Try our AI Health Assistant, browse sample doctor profiles, or create a patient account to save your health history.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/assistant"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#1557B8] font-semibold text-sm hover:bg-blue-50 transition-colors"
            >
              Try AI Assistant
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/40 text-white font-semibold text-sm hover:bg-white/10 transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
