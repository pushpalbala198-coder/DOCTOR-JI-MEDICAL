import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, CheckCircle2, Calendar, AlertTriangle, Video, Phone, Building2 } from 'lucide-react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, makeSafeId, OperationType, handleFirestoreError } from '../lib/firebase';
import { SAMPLE_DOCTORS } from '../data/catalog';
import { useAuth } from '../context/AuthContext';
import { SmartImage } from '../components/SmartImage';

const LOCAL_APPTS_KEY = 'doctorji_demo_appointments_v1';

export const DoctorDetailPage: React.FC = () => {
  const { doctorId } = useParams<{ doctorId: string }>();
  const doctor = SAMPLE_DOCTORS.find((d) => d.id === doctorId);
  const { patient, canWriteFirestore } = useAuth();

  const todayStr = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(todayStr);
  const [slot, setSlot] = useState(doctor?.availableSlots[0] || '10:30 AM');
  const [mode, setMode] = useState<'video' | 'audio' | 'clinic'>('video');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<{ id: string; savedToCloud: boolean } | null>(null);

  useEffect(() => {
    if (doctor) {
      setSlot(doctor.availableSlots[0] || '10:30 AM');
      setConfirmed(null);
      setError('');
    }
  }, [doctorId, doctor]);

  if (!doctor) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#17243A]">Doctor profile not found</h1>
        <Link to="/doctors" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1557B8] hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Find Doctors
        </Link>
      </div>
    );
  }

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!date) {
      setError('Please choose a preferred date.');
      return;
    }
    if (date < todayStr) {
      setError('Please choose today or a future date.');
      return;
    }

    setSubmitting(true);
    const apptId = makeSafeId('appt');
    try {
      let savedToCloud = false;
      if (canWriteFirestore && patient?.uid) {
        const path = `users/${patient.uid}/appointments/${apptId}`;
        try {
          await setDoc(doc(db, path), {
            ownerId: patient.uid,
            doctorId: doctor.id,
            doctorName: doctor.name,
            specialty: doctor.specialty,
            fee: doctor.fee,
            date,
            slot,
            mode,
            reason: reason.trim().slice(0, 500),
            status: 'requested',
            isDemo: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          savedToCloud = true;
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      } else {
        try {
          const prev = JSON.parse(localStorage.getItem(LOCAL_APPTS_KEY) || '[]');
          prev.unshift({
            id: apptId,
            doctorId: doctor.id,
            doctorName: doctor.name,
            specialty: doctor.specialty,
            fee: doctor.fee,
            date,
            slot,
            mode,
            reason: reason.trim(),
            status: 'requested',
            isDemo: true,
          });
          localStorage.setItem(LOCAL_APPTS_KEY, JSON.stringify(prev.slice(0, 20)));
        } catch {
          // ignore
        }
      }

      setConfirmed({ id: apptId, savedToCloud });
      setReason('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save sample appointment request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/doctors"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1557B8] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Find Doctors
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Profile */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            {doctor.image ? (
              <SmartImage
                src={doctor.image}
                alt={`Portrait of ${doctor.name}`}
                fallbackLabel={doctor.initials}
                className="w-24 h-24 rounded-2xl object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div
                className="w-24 h-24 rounded-2xl flex items-center justify-center font-display font-bold text-white text-2xl shrink-0"
                style={{ backgroundColor: doctor.accentColor }}
                aria-hidden="true"
              >
                {doctor.initials}
              </div>
            )}
            <div>
              <p className="text-xs font-medium text-amber-800 mb-1">
                Sample doctor profile — for demonstration only
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#17243A]">{doctor.name}</h1>
              <p className="text-base font-semibold text-[#1557B8] mt-0.5">{doctor.specialty}</p>
              <p className="text-xs text-slate-500 mt-1">
                {doctor.qualifications} · {doctor.experienceYears} years experience · {doctor.location}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5 border-y border-slate-100 text-xs text-slate-600">
            <span className={doctor.status === 'online' ? 'text-[#3F8022] font-semibold' : 'text-slate-500 font-semibold'}>
              {doctor.status === 'online' ? 'Online now' : 'Currently offline'}
            </span>
            <span aria-hidden="true">·</span>
            <span>Languages: {doctor.languages.join(', ')}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-[#3F8022] font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              Sample Verified
            </span>
          </div>

          <div>
            <h2 className="font-display font-bold text-lg text-[#17243A]">About</h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{doctor.bio}</p>
          </div>

          <div>
            <h2 className="font-display font-bold text-lg text-[#17243A]">Areas of Focus</h2>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-700">
              {doctor.focusAreas.map((area) => (
                <div key={area} className="px-3.5 py-2.5 rounded-xl bg-[#F5F8FC] font-medium">
                  {area}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Booking Panel */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-7 space-y-5 lg:sticky lg:top-20 shadow-2xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="font-display text-xl font-bold text-[#17243A] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#1557B8]" />
              Request Appointment
            </h2>
            <span className="font-mono-tabular font-bold text-lg text-[#1557B8]">₹{doctor.fee}</span>
          </div>

          {confirmed ? (
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3 animate-fade-up">
              <div className="flex items-start gap-2.5 text-emerald-950">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-display font-bold text-base">Sample request recorded</p>
                  <p className="text-xs mt-1 leading-relaxed">
                    Reference: <span className="font-mono">{confirmed.id}</span> · {date} at {slot} ({mode}).{' '}
                    {confirmed.savedToCloud ? 'Saved to your patient dashboard.' : 'Saved in local demo mode.'}
                  </p>
                  <p className="text-xs mt-1.5 text-emerald-900">
                    This is a simulated booking request — no real clinic appointment has been scheduled.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {patient && (
                  <Link
                    to="/dashboard"
                    className="px-4 py-2 rounded-lg bg-[#1557B8] text-white text-xs font-semibold"
                  >
                    Open Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setConfirmed(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#17243A] cursor-pointer"
                >
                  Request Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleBook} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Consultation Mode</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'video', label: 'Video', icon: Video },
                    { id: 'audio', label: 'Audio', icon: Phone },
                    { id: 'clinic', label: 'Clinic', icon: Building2 },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMode(opt.id as 'video' | 'audio' | 'clinic')}
                      className={`py-2.5 px-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        mode === opt.id
                          ? 'bg-[#1557B8] text-white border-[#1557B8]'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <opt.icon className="w-3.5 h-3.5" />
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="appt-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Preferred Date
                </label>
                <input
                  id="appt-date"
                  type="date"
                  min={todayStr}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#1557B8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Select Time Slot</label>
                <div className="grid grid-cols-3 gap-2">
                  {doctor.availableSlots.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSlot(s)}
                      className={`py-2 px-2 rounded-lg border text-xs font-mono-tabular font-medium transition-colors cursor-pointer ${
                        slot === s
                          ? 'bg-[#1557B8]/10 text-[#1557B8] border-[#1557B8]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="appt-reason" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Reason for visit (optional)
                </label>
                <textarea
                  id="appt-reason"
                  rows={3}
                  maxLength={500}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Briefly describe what you would like to discuss..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#1557B8] resize-none"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#1557B8] hover:bg-[#10469A] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting Request...' : 'Request Sample Appointment'}
              </button>
              <p className="text-[11px] text-center text-slate-500">
                {canWriteFirestore
                  ? 'Demo appointment request saved to your Firebase account.'
                  : 'Sign in with Google to sync requests across devices (currently local demo mode).'}
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
