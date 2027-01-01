import React, { useState } from 'react';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Mail, Phone, MapPin, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { db, makeSafeId } from '../lib/firebase';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const validate = () => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Please enter a valid email address.';
    if (subject.trim().length < 3) next.subject = 'Please enter a brief subject.';
    if (message.trim().length < 10) next.message = 'Please write at least 10 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('idle');
    setFeedback('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const submissionId = makeSafeId('msg');
      await setDoc(doc(collection(db, 'contactSubmissions'), submissionId), {
        name: name.trim().slice(0, 120),
        email: email.trim().slice(0, 200),
        subject: subject.trim().slice(0, 160),
        message: message.trim().slice(0, 2000),
        createdAt: serverTimestamp(),
      });
      setStatus('success');
      setFeedback('Your message has been saved. Note: This uses editable placeholder contact details for demonstration.');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setErrors({});
    } catch (err) {
      console.error('Contact form submit error:', err);
      setStatus('error');
      setFeedback('We could not save your message right now. Please try again in a moment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <section className="hero-mesh border-b border-slate-200/70">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <p className="text-sm font-semibold text-[#1557B8]">Contact Us</p>
          <h1
            className="mt-2 font-display font-bold text-[#17243A] tracking-tight"
            style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3.1rem)' }}
          >
            Get in touch with DOCTOR-JI
          </h1>
          <p className="mt-3 text-[16px] text-slate-600 max-w-2xl leading-relaxed">
            Have feedback, partnership ideas, or general questions about the website? Send us a message below. For medical emergencies, please call <a href="tel:112" className="text-red-700 font-semibold hover:underline">112</a> immediately.
          </p>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Info Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-7 space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-[#17243A]">Contact Information</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Editable placeholder details — replace with verified organization contact info before launch.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#1557B8]/10 text-[#1557B8] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-xs font-medium text-slate-500">Email (Placeholder)</p>
                  <p className="text-sm font-semibold text-[#17243A] mt-0.5">support@doctorji.example</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#65B83D]/15 text-[#3F8022] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-xs font-medium text-slate-500">Phone (Placeholder)</p>
                  <p className="text-sm font-semibold text-[#17243A] mt-0.5">+91 00000 00000</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-xs font-medium text-slate-500">Office Location (Placeholder)</p>
                  <p className="text-sm font-semibold text-[#17243A] mt-0.5">Your City, State, India</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs font-medium text-slate-500 mb-2">Social Channels (Placeholder Links)</p>
                <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-[#1557B8]">
                  <a href="https://www.instagram.com" target="_blank" rel="noreferrer" className="hover:underline">Instagram</a>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <a href="https://www.linkedin.com" target="_blank" rel="noreferrer" className="hover:underline">LinkedIn</a>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <a href="https://x.com" target="_blank" rel="noreferrer" className="hover:underline">X</a>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <a href="https://www.youtube.com" target="_blank" rel="noreferrer" className="hover:underline">YouTube</a>
                </div>
              </div>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} noValidate className="bg-white rounded-2xl border border-slate-200/80 p-7 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl font-bold text-[#17243A]">Send a Message</h2>

              {status === 'success' && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{feedback}</span>
                </div>
              )}

              {status === 'error' && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <span>{feedback}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-[#17243A] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={120}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#17243A] focus:outline-none focus:ring-2 focus:ring-[#1557B8]/30 focus:border-[#1557B8]"
                  />
                  {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-[#17243A] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    maxLength={200}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#17243A] focus:outline-none focus:ring-2 focus:ring-[#1557B8]/30 focus:border-[#1557B8]"
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-sm font-medium text-[#17243A] mb-1.5">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  maxLength={160}
                  placeholder="How can we help?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#17243A] focus:outline-none focus:ring-2 focus:ring-[#1557B8]/30 focus:border-[#1557B8]"
                />
                {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject}</p>}
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-[#17243A] mb-1.5">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={2000}
                  placeholder="Share your message or question..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#17243A] focus:outline-none focus:ring-2 focus:ring-[#1557B8]/30 focus:border-[#1557B8] resize-y"
                />
                {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1557B8] hover:bg-[#10469A] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sending...' : 'Submit Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};
