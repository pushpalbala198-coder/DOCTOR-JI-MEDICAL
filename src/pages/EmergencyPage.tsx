import React, { useState } from 'react';
import { PhoneCall, AlertTriangle, Hospital, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { FIRST_AID_GUIDES, SAMPLE_HOSPITALS } from '../data/catalog';

const EMERGENCY_CONTACTS = [
  {
    name: 'National Emergency Number (India)',
    number: '112',
    desc: 'Single unified emergency helpline for ambulance, police, and fire assistance across India.',
    primary: true,
  },
  {
    name: 'Ambulance Helpline',
    number: '108',
    desc: 'Emergency medical ambulance response in many Indian states (102 also serves maternal/infant transport).',
    primary: false,
  },
  {
    name: 'Police Emergency',
    number: '100',
    desc: 'Immediate law enforcement response and safety support.',
    primary: false,
  },
  {
    name: 'Health Information Helpline',
    number: '104',
    desc: 'Non-emergency medical information helpline available across multiple states in India.',
    primary: false,
  },
];

export const EmergencyPage: React.FC = () => {
  const [openGuide, setOpenGuide] = useState<string>(FIRST_AID_GUIDES[0].id);

  return (
    <div className="w-full">
      {/* Urgent Header */}
      <section className="bg-red-700 text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-red-100">Emergency Assistance · India</p>
            <h1
              className="mt-2 font-display font-bold tracking-tight"
              style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3.1rem)' }}
            >
              Immediate Emergency Help
            </h1>
            <p className="mt-3 text-[15.5px] text-red-50 leading-relaxed">
              In a life-threatening emergency such as chest pain, trouble breathing, heavy bleeding, stroke symptoms, or severe injury, do not wait for online advice. Call <strong>112</strong> immediately.
            </p>
          </div>

          <a
            href="tel:112"
            className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-white text-red-700 hover:bg-red-50 font-display font-bold text-xl shadow-xl transition-colors shrink-0"
          >
            <PhoneCall className="w-6 h-6" />
            Call 112 Now
          </a>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Emergency Numbers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {EMERGENCY_CONTACTS.map((item) => (
            <div
              key={item.number}
              className={`rounded-2xl p-6 flex flex-col justify-between border ${
                item.primary
                  ? 'bg-red-50 border-red-200'
                  : 'bg-white border-slate-200/80'
              }`}
            >
              <div>
                <p className="text-xs font-semibold text-slate-500">{item.name}</p>
                <p
                  className={`mt-2 font-mono-tabular text-4xl font-bold ${
                    item.primary ? 'text-red-700' : 'text-[#1557B8]'
                  }`}
                >
                  {item.number}
                </p>
                <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
              <a
                href={`tel:${item.number}`}
                className={`mt-5 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors ${
                  item.primary
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-[#1557B8] hover:bg-[#10469A] text-white'
                }`}
              >
                <PhoneCall className="w-4 h-4" />
                Dial {item.number}
              </a>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* First Aid Educational Guides */}
          <div className="lg:col-span-7 space-y-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#17243A]">
                Educational First-Aid Reference
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Calm, basic steps while professional emergency responders are on the way.
              </p>
            </div>

            <div className="space-y-3">
              {FIRST_AID_GUIDES.map((guide) => {
                const isOpen = openGuide === guide.id;
                return (
                  <div
                    key={guide.id}
                    className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenGuide(isOpen ? '' : guide.id)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
                    >
                      <div>
                        <h3 className="font-display font-bold text-base text-[#17243A]">{guide.title}</h3>
                        <p className="text-xs text-red-700 font-medium mt-0.5">{guide.urgency}</p>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 border-t border-slate-100 space-y-3">
                        <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside leading-relaxed">
                          {guide.steps.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ol>
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                          <span><strong>Avoid:</strong> {guide.avoid}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Nearby Hospitals */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#17243A]">Nearby Hospitals</h2>
              <p className="mt-1 text-sm text-slate-600">
                Quick directory placeholders plus live map lookup for hospitals closest to you.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
              {SAMPLE_HOSPITALS.map((h) => (
                <div key={h.id} className="pb-4 border-b border-slate-100 last:border-b-0 last:pb-0">
                  <div className="flex items-start gap-3">
                    <span className="w-9 h-9 rounded-lg bg-[#1557B8]/10 text-[#1557B8] flex items-center justify-center shrink-0">
                      <Hospital className="w-4 h-4" />
                    </span>
                    <div>
                      <h3 className="font-display font-semibold text-sm text-[#17243A]">{h.name}</h3>
                      <p className="text-xs text-[#3F8022] font-medium mt-0.5">
                        {h.type} · {h.hours}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">{h.note}</p>
                    </div>
                  </div>
                </div>
              ))}

              <a
                href="https://www.google.com/maps/search/hospitals+near+me"
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#65B83D] hover:bg-[#529B30] text-white text-sm font-semibold transition-colors"
              >
                Open Nearby Hospitals on Maps
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
