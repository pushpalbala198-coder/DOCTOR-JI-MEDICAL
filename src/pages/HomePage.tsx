import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Stethoscope,
  ScanLine,
  Pill,
  PhoneCall,
  BookOpenCheck,
  ShieldCheck,
  Clock,
  HeartPulse,
  MapPin,
  AlertTriangle,
  Sparkles,
  Check,
} from 'lucide-react';
import { SmartImage } from '../components/SmartImage';

const HERO_IMG = '/src/assets/images/hero_medical_care_1797942227905.jpg';
const REMOTE_IMG = '/src/assets/images/remote_telemedicine_1797942230790.jpg';

const DEMO_STATS = [
  { label: 'Core healthcare services', value: '06', note: 'Connected tools in one platform' },
  { label: 'Sample doctor profiles', value: '06+', note: 'Primary & specialist care demos' },
  { label: 'AI health assistance', value: '24/7', note: 'Bilingual English & Hindi support' },
  { label: 'Patient accessibility', value: '100%', note: 'Mobile, tablet & desktop ready' },
];

const PROBLEMS = [
  {
    index: '01',
    icon: AlertTriangle,
    title: 'Self-treatment without clarity',
    body: 'People often guess or take leftover medicines without understanding what symptoms may mean or when to see a doctor.',
  },
  {
    index: '02',
    icon: HeartPulse,
    title: 'Urgent first-aid gaps in crises',
    body: 'During accidents, heatwaves, or disasters, injured people and bystanders need immediate, calm first-aid guidance and emergency numbers.',
  },
  {
    index: '03',
    icon: MapPin,
    title: 'Limited access in remote areas',
    body: 'Families living far from major hospitals face long travel distances, fewer specialists, and delayed health information.',
  },
  {
    index: '04',
    icon: PhoneCall,
    title: 'Delayed urgent assistance',
    body: 'Knowing whom to call and where to look during an urgent medical episode can save critical minutes for a patient.',
  },
];

const SOLUTIONS = [
  {
    icon: Bot,
    iconStyle: 'text-[#1557B8] bg-[#1557B8]/10 group-hover:bg-[#1557B8] group-hover:text-white',
    title: 'AI Health Assistance',
    desc: 'Educational health Q&A and symptom guidance in English and Hindi with clear safety signposting.',
    to: '/assistant',
    cta: 'Try AI Assistant',
  },
  {
    icon: Stethoscope,
    iconStyle: 'text-[#1557B8] bg-[#1557B8]/10 group-hover:bg-[#1557B8] group-hover:text-white',
    title: 'Online Doctor Consultations',
    desc: 'Browse sample doctor profiles by specialty, view availability and fees, and request consultations online.',
    to: '/doctors',
    cta: 'Find Doctors',
  },
  {
    icon: ScanLine,
    iconStyle: 'text-[#2563EB] bg-[#2563EB]/10 group-hover:bg-[#2563EB] group-hover:text-white',
    title: 'Medicine Scanner',
    desc: 'Upload or capture packaging photos to extract visible medicine names, ingredients, and expiry dates.',
    to: '/scanner',
    cta: 'Scan Medicine',
  },
  {
    icon: Pill,
    iconStyle: 'text-[#3F8022] bg-[#65B83D]/15 group-hover:bg-[#65B83D] group-hover:text-white',
    title: 'Order Medicine',
    desc: 'Search essentials, add items to cart, upload prescriptions where required, and place simulated orders.',
    to: '/pharmacy',
    cta: 'Browse Pharmacy',
  },
  {
    icon: PhoneCall,
    iconStyle: 'text-red-700 bg-red-50 group-hover:bg-red-600 group-hover:text-white',
    title: 'Emergency Support',
    desc: 'Direct tap-to-call access to India’s national emergency number 112, ambulance helplines, and first-aid guides.',
    to: '/emergency',
    cta: 'Emergency Help',
  },
  {
    icon: BookOpenCheck,
    iconStyle: 'text-[#3F8022] bg-[#65B83D]/15 group-hover:bg-[#65B83D] group-hover:text-white',
    title: 'Daily Health Tips',
    desc: 'Practical habits across nutrition, hydration, sleep, fitness, and mental wellness — plus AI-generated tips.',
    to: '/health-tips',
    cta: 'Explore Tips',
  },
];

const STEPS = [
  { num: '01', title: 'Visit DOCTOR-JI', desc: 'Open the platform on any phone, tablet, or computer—anytime, anywhere.' },
  { num: '02', title: 'Choose a healthcare service', desc: 'Select AI guidance, doctor discovery, packaging scan, pharmacy, emergency help, or tips.' },
  { num: '03', title: 'Connect with AI or a doctor', desc: 'Ask questions in English or Hindi or request a sample consultation slot.' },
  { num: '04', title: 'Receive practical guidance', desc: 'Review clear next steps, save helpful tips, and access urgent care contacts when needed.' },
];

const WHY_US = [
  'Easy-to-use, clutter-free interface designed for all ages',
  'Clear doctor profile structure ready for verified onboarding',
  'Accessible from smaller towns and remote communities',
  'Transparent sample consultation fees and medicine prices',
  'Private owner-scoped patient accounts via Firebase',
  'Six everyday healthcare tools unified in one experience',
];

const SAMPLE_TESTIMONIALS = [
  {
    name: 'Ritu Verma',
    role: 'Homemaker · Lucknow',
    quote:
      'Being able to read basic guidance in Hindi before calling a doctor made our late-evening fever worry much easier to handle.',
  },
  {
    name: 'Sandeep Deshmukh',
    role: 'Small Business Owner · Nashik',
    quote:
      'The Medicine Scanner helped me quickly check the expiry date and printed composition on a box whose label was hard to read.',
  },
  {
    name: 'Kavita Choudhary',
    role: 'College Student · Jaipur',
    quote:
      'Having Emergency 112 instructions, first-aid basics, and daily health habits in one calm app is genuinely practical for my family.',
  },
];

export const HomePage: React.FC = () => {
  return (
    <div className="w-full">
      {/* HERO SECTION */}
      <section className="hero-mesh border-b border-slate-200/70">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 animate-fade-up">
              <p className="text-sm font-semibold text-[#1557B8] mb-3.5">
                DOCTOR-JI MEDICAL · Your Doctor, Just a Tap Away
              </p>
              <h1
                className="font-display font-bold text-[#17243A] tracking-tight leading-[1.06]"
                style={{ fontSize: 'clamp(2.35rem, 4.15vw, 3.7rem)', textWrap: 'balance' }}
              >
                Healthcare Made Smarter, Simpler and Accessible.
              </h1>
              <p className="mt-5 text-[16.5px] text-slate-600 leading-relaxed max-w-[54ch]">
                Experience the future of healthcare with AI-powered health assistance, trusted doctors and convenient medical services, all in one place.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#1557B8] hover:bg-[#10469A] text-white font-semibold text-[15px] transition-colors shadow-sm whitespace-nowrap shrink-0"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-[#17243A] border border-slate-300 font-semibold text-[15px] transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Services
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                <span>English & Hindi AI</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>Sample doctors & demo pharmacy</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>
                  India emergency:{' '}
                  <a href="tel:112" className="font-semibold text-red-700 hover:underline">
                    112
                  </a>
                </span>
              </div>
            </div>

            {/* Right Visual + Floating Cards */}
            <div className="lg:col-span-6 relative animate-fade-up-delay-1">
              <div className="relative rounded-3xl overflow-hidden shadow-xl border border-white aspect-[4/3] bg-gradient-to-br from-[#1557B8]/10 to-[#65B83D]/10">
                <SmartImage
                  src={HERO_IMG}
                  alt="Indian physician consulting with a patient on a tablet inside a bright modern clinic"
                  fallbackLabel="DOCTOR-JI MEDICAL"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#17243A]/20 via-transparent to-transparent pointer-events-none" />
              </div>

              {/* Subtle floating glass cards */}
              <Link
                to="/assistant"
                className="hidden sm:flex glass-panel rounded-2xl px-3.5 py-2.5 items-center gap-2.5 absolute -top-4 left-4 animate-float-a hover:scale-[1.03] transition-transform"
              >
                <span className="w-9 h-9 rounded-xl bg-[#1557B8]/10 text-[#1557B8] flex items-center justify-center shrink-0">
                  <Bot className="w-4.5 h-4.5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#17243A] leading-tight">AI Health Assistant</p>
                  <p className="text-[11px] text-slate-500 leading-tight mt-0.5">English & Hindi</p>
                </div>
              </Link>

              <Link
                to="/doctors"
                className="hidden sm:flex glass-panel rounded-2xl px-3.5 py-2.5 items-center gap-2.5 absolute top-8 -right-3 animate-float-b hover:scale-[1.03] transition-transform"
              >
                <span className="w-9 h-9 rounded-xl bg-[#65B83D]/15 text-[#3F8022] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4.5 h-4.5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#17243A] leading-tight">Verified Doctors</p>
                  <p className="text-[11px] text-slate-500 leading-tight mt-0.5">Sample directory</p>
                </div>
              </Link>

              <Link
                to="/emergency"
                className="hidden sm:flex glass-panel rounded-2xl px-3.5 py-2.5 items-center gap-2.5 absolute bottom-6 -left-4 animate-float-b hover:scale-[1.03] transition-transform"
              >
                <span className="w-9 h-9 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                  <Clock className="w-4.5 h-4.5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#17243A] leading-tight">24/7 Assistance</p>
                  <p className="text-[11px] text-slate-500 leading-tight mt-0.5">Guidance & 112 help</p>
                </div>
              </Link>

              <Link
                to="/pharmacy"
                className="hidden sm:flex glass-panel rounded-2xl px-3.5 py-2.5 items-center gap-2.5 absolute -bottom-4 right-5 animate-float-a hover:scale-[1.03] transition-transform"
              >
                <span className="w-9 h-9 rounded-xl bg-[#65B83D]/15 text-[#3F8022] flex items-center justify-center shrink-0">
                  <Pill className="w-4.5 h-4.5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#17243A] leading-tight">Easy Medicine Access</p>
                  <p className="text-[11px] text-slate-500 leading-tight mt-0.5">Scan & order</p>
                </div>
              </Link>

              {/* Mobile quick links */}
              <div className="grid grid-cols-2 gap-2.5 mt-4 sm:hidden">
                {[
                  { icon: Bot, label: 'AI Health Assistant', to: '/assistant' },
                  { icon: ShieldCheck, label: 'Verified Doctors', to: '/doctors' },
                  { icon: Clock, label: '24/7 Assistance', to: '/emergency' },
                  { icon: Pill, label: 'Easy Medicine Access', to: '/pharmacy' },
                ].map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="bg-white rounded-xl border border-slate-200 px-3 py-2.5 flex items-center gap-2"
                  >
                    <item.icon className="w-4 h-4 text-[#1557B8] shrink-0" />
                    <span className="text-xs font-semibold text-[#17243A]">{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Demonstration Statistics Strip */}
          <div className="mt-14 lg:mt-18 pt-8 border-t border-slate-200/80 animate-fade-up-delay-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <h2 className="font-display text-sm font-semibold text-[#17243A]">Platform Overview</h2>
              <p className="text-xs text-slate-500">
                Illustrative demonstration data — not live platform adoption totals
              </p>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {DEMO_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs"
                >
                  <p className="font-mono-tabular font-semibold text-3xl text-[#1557B8] tracking-tight">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-[#17243A]">{stat.label}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{stat.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEMS WE SOLVE */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-[#1557B8]">Problems We Solve</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#17243A] tracking-tight" style={{ textWrap: 'balance' }}>
            Everyday healthcare gaps deserve clear, reachable answers.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {PROBLEMS.map((item) => (
            <div
              key={item.index}
              className="card-lift bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="w-11 h-11 rounded-xl bg-[#1557B8]/8 text-[#1557B8] flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5" />
                </span>
                <span className="font-mono-tabular text-xs font-medium text-slate-400">{item.index}</span>
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold text-[#17243A]">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* OUR SOLUTION */}
      <section className="bg-white border-y border-slate-200/80">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#3F8022]">Our Solution</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#17243A] tracking-tight" style={{ textWrap: 'balance' }}>
                Six connected healthcare tools built for real families.
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1557B8] hover:underline whitespace-nowrap shrink-0"
            >
              View all services <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SOLUTIONS.map((sol) => (
              <Link
                key={sol.title}
                to={sol.to}
                className="group card-lift bg-[#F5F8FC] hover:bg-white rounded-2xl border border-slate-200/80 hover:border-[#1557B8]/35 p-6 flex flex-col justify-between"
              >
                <div>
                  <span
                    className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors duration-200 ${sol.iconStyle}`}
                  >
                    <sol.icon className="w-5 h-5" />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-semibold text-[#17243A]">{sol.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{sol.desc}</p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1557B8]">
                  {sol.cta}
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-[#1557B8]">How It Works</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#17243A] tracking-tight" style={{ textWrap: 'balance' }}>
            Four straightforward steps to calm, guided care.
          </h2>
        </div>

        <div className="mt-12 relative">
          <div className="hidden lg:block absolute top-5 left-0 right-0 h-[2px] bg-gradient-to-r from-[#1557B8]/30 via-[#2563EB]/25 to-[#65B83D]/35" aria-hidden="true" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {STEPS.map((step) => (
              <div key={step.num} className="space-y-3">
                <span className="w-10 h-10 rounded-xl bg-white border border-slate-200 shadow-2xs font-mono-tabular text-sm font-semibold text-[#1557B8] inline-flex items-center justify-center relative z-10">
                  {step.num}
                </span>
                <h3 className="font-display text-lg font-semibold text-[#17243A]">{step.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US + REMOTE CARE */}
      <section className="bg-white border-y border-slate-200/80">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden border border-slate-200/80 shadow-md aspect-[16/10] bg-slate-100">
                <SmartImage
                  src={REMOTE_IMG}
                  alt="Indian family smiling during a remote smartphone video consultation with a doctor"
                  fallbackLabel="Remote Telemedicine"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Designed with remote households and first-time digital healthcare users in mind.
              </p>
            </div>

            <div className="lg:col-span-6">
              <p className="text-sm font-semibold text-[#3F8022]">Why Choose DOCTOR-JI?</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#17243A] tracking-tight" style={{ textWrap: 'balance' }}>
                Built for clarity, trust, and everyday accessibility.
              </h2>
              <ul className="mt-7 space-y-3.5">
                {WHY_US.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-[15px] text-[#17243A]">
                    <span className="mt-0.5 w-5 h-5 rounded-full bg-[#65B83D]/15 text-[#3F8022] flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/assistant"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1557B8] hover:bg-[#10469A] text-white text-sm font-semibold transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  Try AI Assistant
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 text-[#17243A] hover:bg-slate-50 text-sm font-semibold transition-colors"
                >
                  Read Our Mission
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-[#1557B8]">Sample User Stories</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#17243A] tracking-tight">
              How families use DOCTOR-JI
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Sample illustrative testimonials for demonstration
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {SAMPLE_TESTIMONIALS.map((item) => (
            <blockquote
              key={item.name}
              className="card-lift bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col justify-between"
            >
              <p className="text-[15px] text-slate-700 leading-relaxed">“{item.quote}”</p>
              <footer className="mt-6 pt-4 border-t border-slate-100">
                <p className="font-display font-semibold text-sm text-[#17243A]">{item.name}</p>
                <p className="text-xs text-slate-500">{item.role}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* FINAL CONVERSION CTA */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-3xl bg-gradient-to-br from-[#1557B8] via-[#1B5FC7] to-[#2563EB] text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-lg">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-blue-100 mb-2">DOCTOR-JI MEDICAL</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight" style={{ textWrap: 'balance' }}>
              Start your smarter healthcare journey today.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-blue-100 leading-relaxed">
              Ask our bilingual AI Health Assistant a question, scan a medicine box, or create a free account to save tips and sample requests.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#1557B8] hover:bg-blue-50 font-semibold text-sm transition-colors shadow-xs"
            >
              Create Account
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/assistant"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/40 text-white hover:bg-white/10 font-semibold text-sm transition-colors"
            >
              Open AI Assistant
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
