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
  Check,
} from 'lucide-react';

const SERVICES = [
  {
    id: 'ai-assistant',
    number: '01',
    icon: Bot,
    accent: 'text-[#1557B8] bg-[#1557B8]/10',
    title: 'AI Health Assistant',
    description: 'Get general health information and guidance through our AI-powered assistant.',
    features: [
      'Describe symptoms in everyday language',
      'Ask health-related questions',
      'Receive educational information',
      'Get suggestions for appropriate next steps',
      'English and Hindi language support',
    ],
    cta: 'Try AI Assistant',
    to: '/assistant',
    buttonClass: 'bg-[#1557B8] hover:bg-[#10469A] text-white',
  },
  {
    id: 'doctor-consultation',
    number: '02',
    icon: Stethoscope,
    accent: 'text-[#1557B8] bg-[#1557B8]/10',
    title: 'Online Doctor Consultation',
    description: 'Connect with qualified healthcare professionals from the comfort of your home.',
    features: [
      'Browse sample doctor profiles',
      'View specialisations and qualifications',
      'Check availability status',
      'View transparent consultation fees',
      'Request appointment slots',
    ],
    cta: 'Find a Doctor',
    to: '/doctors',
    buttonClass: 'bg-[#1557B8] hover:bg-[#10469A] text-white',
  },
  {
    id: 'medicine-scanner',
    number: '03',
    icon: ScanLine,
    accent: 'text-[#2563EB] bg-[#2563EB]/10',
    title: 'Medicine Scanner',
    description: 'Identify visible medicine packaging information using AI-powered image recognition.',
    features: [
      'Upload medicine packaging image',
      'Live camera capture access',
      'Instant image preview',
      'OCR-based visible text extraction',
      'Safety warnings for unclear photos',
    ],
    cta: 'Scan Medicine',
    to: '/scanner',
    buttonClass: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white',
  },
  {
    id: 'order-medicine',
    number: '04',
    icon: Pill,
    accent: 'text-[#3F8022] bg-[#65B83D]/15',
    title: 'Order Medicine',
    description: 'Conveniently access prescribed medicines through pharmacy partners.',
    features: [
      'Search medicines and home essentials',
      'View clear product details & prices',
      'Upload prescriptions where required',
      'Add products to shopping cart',
      'Simulated checkout with delivery details',
    ],
    cta: 'Order Medicine',
    to: '/pharmacy',
    buttonClass: 'bg-[#1557B8] hover:bg-[#10469A] text-white',
  },
  {
    id: 'emergency-assistance',
    number: '05',
    icon: PhoneCall,
    accent: 'text-red-700 bg-red-50',
    title: 'Emergency Assistance',
    description: 'Find important emergency contacts and access basic emergency guidance.',
    features: [
      'One-tap Ambulance & 112 emergency call',
      'National emergency helpline (India: 112)',
      'Police and medical helpline contacts',
      'Nearby hospitals lookup reference',
      'Step-by-step educational first-aid guides',
    ],
    cta: 'Get Emergency Help',
    to: '/emergency',
    buttonClass: 'bg-red-600 hover:bg-red-700 text-white',
  },
  {
    id: 'health-tips',
    number: '06',
    icon: BookOpenCheck,
    accent: 'text-[#3F8022] bg-[#65B83D]/15',
    title: 'Health Tips',
    description: 'Improve your health awareness through simple daily health information.',
    features: [
      'Daily health tips & AI tip generator',
      'Nutrition and balanced eating',
      'Fitness and gentle movement',
      'Hydration and sleep hygiene',
      'Save favourite tips to your dashboard',
    ],
    cta: 'Explore Health Tips',
    to: '/health-tips',
    buttonClass: 'bg-[#1557B8] hover:bg-[#10469A] text-white',
  },
];

export const ServicesPage: React.FC = () => {
  return (
    <div className="w-full">
      <section className="hero-mesh border-b border-slate-200/70">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <p className="text-sm font-semibold text-[#1557B8]">Our Services</p>
          <h1
            className="mt-2 font-display font-bold text-[#17243A] tracking-tight"
            style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3.1rem)', textWrap: 'balance' }}
          >
            Six practical healthcare services in one place.
          </h1>
          <p className="mt-4 text-[16px] text-slate-600 max-w-2xl leading-relaxed">
            Every tool inside DOCTOR-JI MEDICAL is designed to be simple to understand, mobile-friendly, and clear about when to consult a qualified professional.
          </p>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {SERVICES.map((svc) => (
            <article
              key={svc.id}
              className="card-lift bg-white rounded-2xl border border-slate-200/80 p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <span className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${svc.accent}`}>
                    <svc.icon className="w-6 h-6" />
                  </span>
                  <span className="font-mono-tabular text-xs font-medium text-slate-400">{svc.number}</span>
                </div>
                <h2 className="mt-5 font-display text-2xl font-bold text-[#17243A]">{svc.title}</h2>
                <p className="mt-2 text-[15px] text-slate-600 leading-relaxed">{svc.description}</p>
                <ul className="mt-5 space-y-2.5">
                  {svc.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check className="w-4 h-4 text-[#65B83D] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-7 pt-5 border-t border-slate-100">
                <Link
                  to={svc.to}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors ${svc.buttonClass}`}
                >
                  {svc.cta}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
