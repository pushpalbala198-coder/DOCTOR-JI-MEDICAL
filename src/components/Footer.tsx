import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <footer className="bg-[#17243A] text-slate-200 mt-auto">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-1">
            <BrandLogo light />
            <p className="mt-4 text-sm text-slate-300 leading-relaxed max-w-xs">
              Your Doctor, Just a Tap Away – Anytime, Anywhere. Accessible health education, AI guidance, doctor consultations, and emergency reference in one place.
            </p>
            <div className="mt-5 flex items-center gap-4 text-sm text-slate-300">
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors"
              >
                Instagram
              </a>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors"
              >
                LinkedIn
              </a>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors"
              >
                X
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-display font-semibold text-white text-sm mb-4">Platform</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">Services</Link></li>
              <li><Link to="/doctors" className="hover:text-white transition-colors">Find Doctors</Link></li>
              <li><Link to="/health-tips" className="hover:text-white transition-colors">Health Tips</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display font-semibold text-white text-sm mb-4">Care Tools</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link to="/assistant" className="hover:text-white transition-colors">AI Health Assistant</Link></li>
              <li><Link to="/scanner" className="hover:text-white transition-colors">Medicine Scanner</Link></li>
              <li><Link to="/pharmacy" className="hover:text-white transition-colors">Order Medicine</Link></li>
              <li><Link to="/emergency" className="text-red-300 hover:text-red-200 transition-colors">Emergency Assistance (112)</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display font-semibold text-white text-sm mb-4">Contact</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>Email: support@doctorji.example</li>
              <li>Phone: +91 00000 00000 (Placeholder)</li>
              <li>India Emergency: <a href="tel:112" className="text-white font-semibold underline underline-offset-4">112</a></li>
              <li>
                <Link to="/contact" className="text-[#9CE478] hover:text-white transition-colors font-medium">
                  Send a message
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-700/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} DOCTOR-JI MEDICAL. Educational demonstration platform — not a substitute for professional medical diagnosis or emergency care.
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms & Conditions
            </button>
          </div>
        </div>
      </div>

      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={legalModal === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="bg-white text-[#17243A] rounded-2xl max-w-lg w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200">
              <h2 className="font-display font-bold text-lg">
                {legalModal === 'privacy' ? 'Privacy Policy (Summary)' : 'Terms & Conditions (Summary)'}
              </h2>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm text-slate-600 leading-relaxed">
              {legalModal === 'privacy' ? (
                <>
                  <p>
                    Account records, saved health tips, sample appointment requests, simulated orders, and chat history created when signed in are stored privately under your authenticated Firebase user ID.
                  </p>
                  <p>
                    Images uploaded to the Medicine Scanner are processed server-side for packaging text recognition and are not permanently stored inside the database.
                  </p>
                  <p>
                    Do not submit sensitive government IDs or confidential medical records on this demonstration platform. Replace this placeholder policy with your legal counsel’s approved document before commercial launch.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    DOCTOR-JI MEDICAL provides general educational health information, sample doctor listings, and simulated pharmacy checkout workflows for demonstration purposes.
                  </p>
                  <p>
                    AI Health Assistant responses and Medicine Scanner outputs do not constitute medical diagnosis, prescriptions, or dosage instructions. Always consult a qualified physician or pharmacist.
                  </p>
                  <p>
                    For life-threatening emergencies in India, immediately call <strong>112</strong> or go to the nearest hospital emergency department.
                  </p>
                </>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-4 py-2 rounded-lg bg-[#1557B8] text-white text-sm font-semibold hover:bg-[#10469A]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
