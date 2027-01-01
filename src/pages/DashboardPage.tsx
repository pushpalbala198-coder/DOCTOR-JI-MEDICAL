import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bot,
  Stethoscope,
  ScanLine,
  Pill,
  PhoneCall,
  BookOpenCheck,
  Calendar,
  ShoppingBag,
  Bookmark,
  LogOut,
  MessageSquare,
  AlertTriangle,
  ArrowRight,
  FileText,
} from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

interface AppointmentRecord {
  id: string;
  doctorName: string;
  specialty: string;
  fee: number;
  date: string;
  slot: string;
  mode: string;
  status: string;
}

interface OrderRecord {
  id: string;
  itemsSummary: string;
  total: number;
  requiresPrescription: boolean;
  prescriptionFileName?: string;
  status: string;
}

interface SavedTipRecord {
  id: string;
  title: string;
  category: string;
  summary: string;
}

interface ChatSessionRecord {
  id: string;
  title: string;
  language: string;
  messageCount: number;
}

const QUICK_LINKS = [
  { to: '/assistant', label: 'AI Health Assistant', desc: 'Ask in EN / Hindi', icon: Bot, color: 'text-[#1557B8] bg-[#1557B8]/10' },
  { to: '/doctors', label: 'Find Doctors', desc: 'Sample directory', icon: Stethoscope, color: 'text-[#1557B8] bg-[#1557B8]/10' },
  { to: '/scanner', label: 'Medicine Scanner', desc: 'OCR label check', icon: ScanLine, color: 'text-[#2563EB] bg-[#2563EB]/10' },
  { to: '/pharmacy', label: 'Order Medicine', desc: 'Simulated cart', icon: Pill, color: 'text-[#3F8022] bg-[#65B83D]/15' },
  { to: '/health-tips', label: 'Health Tips', desc: 'Daily & AI tips', icon: BookOpenCheck, color: 'text-[#3F8022] bg-[#65B83D]/15' },
  { to: '/emergency', label: 'Emergency (112)', desc: 'Helplines & first aid', icon: PhoneCall, color: 'text-red-700 bg-red-50' },
];

function getTimeGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

export const DashboardPage: React.FC = () => {
  const { patient, canWriteFirestore, isDemoMode, signOut } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'overview' | 'appointments' | 'orders' | 'tips' | 'chats'>('overview');
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [savedTips, setSavedTips] = useState<SavedTipRecord[]>([]);
  const [chats, setChats] = useState<ChatSessionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function loadAll() {
      setLoading(true);
      if (canWriteFirestore && patient?.uid) {
        const uid = patient.uid;
        try {
          const [apptSnap, ordSnap, tipSnap, chatSnap] = await Promise.all([
            getDocs(query(collection(db, `users/${uid}/appointments`), where('ownerId', '==', uid), limit(25))),
            getDocs(query(collection(db, `users/${uid}/orders`), where('ownerId', '==', uid), limit(25))),
            getDocs(query(collection(db, `users/${uid}/savedTips`), where('ownerId', '==', uid), limit(30))),
            getDocs(query(collection(db, `users/${uid}/chatSessions`), where('ownerId', '==', uid), limit(20))),
          ]);

          if (!cancelled) {
            setAppointments(
              apptSnap.docs.map((d) => ({
                id: d.id,
                doctorName: String(d.data().doctorName || ''),
                specialty: String(d.data().specialty || ''),
                fee: Number(d.data().fee || 0),
                date: String(d.data().date || ''),
                slot: String(d.data().slot || ''),
                mode: String(d.data().mode || 'video'),
                status: String(d.data().status || 'requested'),
              }))
            );
            setOrders(
              ordSnap.docs.map((d) => ({
                id: d.id,
                itemsSummary: String(d.data().itemsSummary || ''),
                total: Number(d.data().total || 0),
                requiresPrescription: Boolean(d.data().requiresPrescription),
                prescriptionFileName: String(d.data().prescriptionFileName || ''),
                status: String(d.data().status || 'demo_placed'),
              }))
            );
            setSavedTips(
              tipSnap.docs.map((d) => ({
                id: d.id,
                title: String(d.data().title || ''),
                category: String(d.data().category || ''),
                summary: String(d.data().summary || ''),
              }))
            );
            setChats(
              chatSnap.docs.map((d) => ({
                id: d.id,
                title: String(d.data().title || 'Chat'),
                language: String(d.data().language || 'en'),
                messageCount: Number(d.data().messageCount || 0),
              }))
            );
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, `users/${uid}`);
        }
      } else {
        try {
          setAppointments(JSON.parse(localStorage.getItem('doctorji_demo_appointments_v1') || '[]'));
          setOrders(JSON.parse(localStorage.getItem('doctorji_demo_orders_v1') || '[]'));
          setSavedTips(JSON.parse(localStorage.getItem('doctorji_saved_tips_v1') || '[]'));
          const localChats = JSON.parse(localStorage.getItem('doctorji_chat_sessions_v1') || '{}');
          setChats(localChats.sessions || []);
        } catch {
          // ignore
        }
      }
      if (!cancelled) setLoading(false);
    }
    loadAll();
    return () => {
      cancelled = true;
    };
  }, [canWriteFirestore, patient?.uid]);

  const cancelAppointment = async (apptId: string) => {
    const next = appointments.map((a) => (a.id === apptId ? { ...a, status: 'cancelled' } : a));
    setAppointments(next);
    if (canWriteFirestore && patient?.uid) {
      const path = `users/${patient.uid}/appointments/${apptId}`;
      try {
        await updateDoc(doc(db, path), {
          status: 'cancelled',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    } else {
      try {
        localStorage.setItem('doctorji_demo_appointments_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
    }
  };

  const cancelOrder = async (orderId: string) => {
    const next = orders.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o));
    setOrders(next);
    if (canWriteFirestore && patient?.uid) {
      const path = `users/${patient.uid}/orders/${orderId}`;
      try {
        await updateDoc(doc(db, path), {
          status: 'cancelled',
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    } else {
      try {
        localStorage.setItem('doctorji_demo_orders_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
    }
  };

  const removeSavedTip = async (tipId: string) => {
    const next = savedTips.filter((t) => t.id !== tipId);
    setSavedTips(next);
    if (canWriteFirestore && patient?.uid) {
      try {
        await deleteDoc(doc(db, `users/${patient.uid}/savedTips`, tipId));
      } catch (err) {
        console.error('Could not delete tip:', err);
      }
    } else {
      try {
        localStorage.setItem('doctorji_saved_tips_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const sideTabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'appointments', label: `Appointments (${appointments.length})` },
    { id: 'orders', label: `Orders (${orders.length})` },
    { id: 'tips', label: `Saved Tips (${savedTips.length})` },
    { id: 'chats', label: `AI Chats (${chats.length})` },
  ] as const;

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Sidebar */}
        <aside className="lg:col-span-3 bg-white rounded-3xl border border-slate-200/80 p-5 space-y-5 lg:sticky lg:top-20">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#1557B8] to-[#2563EB] text-white font-display font-bold flex items-center justify-center shrink-0">
              {(patient?.displayName || 'P').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-display font-bold text-sm text-[#17243A] truncate">{patient?.displayName}</p>
              <p className="text-xs text-slate-500 truncate">
                {isDemoMode ? 'Local Demo Mode' : patient?.email}
              </p>
            </div>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0" aria-label="Dashboard sections">
            {sideTabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2.5 rounded-xl text-left text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  tab === t.id
                    ? 'bg-[#1557B8]/10 text-[#1557B8] font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#17243A]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <div className="pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-red-700 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#1557B8]">{getTimeGreeting()}</p>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#17243A]">
                {patient?.displayName}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Access all six DOCTOR-JI tools and review your saved records in one place.
              </p>
            </div>
            {isDemoMode && (
              <span className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg shrink-0">
                Local Demo Mode (not cloud-synced)
              </span>
            )}
          </div>

          {!isDemoMode && patient && !patient.emailVerified && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                Please verify your email address to enable secure Firestore cloud syncing. Records created right now stay in your browser locally.
              </span>
            </div>
          )}

          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Sample Appointments', val: appointments.length, icon: Calendar, target: 'appointments' as const },
                  { label: 'Demo Orders', val: orders.length, icon: ShoppingBag, target: 'orders' as const },
                  { label: 'Saved Tips', val: savedTips.length, icon: Bookmark, target: 'tips' as const },
                  { label: 'AI Chat Sessions', val: chats.length, icon: MessageSquare, target: 'chats' as const },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => setTab(stat.target)}
                    className="card-lift bg-white rounded-2xl border border-slate-200/80 p-5 text-left cursor-pointer"
                  >
                    <stat.icon className="w-4 h-4 text-[#1557B8]" />
                    <p className="mt-3 font-mono-tabular text-2xl font-bold text-[#17243A]">{stat.val}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
                  </button>
                ))}
              </div>

              <div className="bg-white rounded-3xl border border-slate-200/80 p-6">
                <h2 className="font-display text-lg font-bold text-[#17243A] mb-4">Quick Services</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {QUICK_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="card-lift p-4 rounded-2xl border border-slate-200/80 hover:border-[#1557B8]/40 flex items-center gap-3.5"
                    >
                      <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
                        <item.icon className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-display font-semibold text-sm text-[#17243A] truncate">{item.label}</p>
                        <p className="text-[11px] text-slate-500 truncate">{item.desc}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {(chats.length > 0 || appointments.length > 0) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {chats.length > 0 && (
                    <div className="bg-white rounded-3xl border border-slate-200/80 p-6">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-display font-bold text-base text-[#17243A]">Recent AI Chat</h3>
                        <button
                          type="button"
                          onClick={() => setTab('chats')}
                          className="text-xs font-semibold text-[#1557B8] hover:underline cursor-pointer"
                        >
                          See all
                        </button>
                      </div>
                      <Link
                        to={`/assistant?session=${encodeURIComponent(chats[0].id)}`}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F5F8FC] hover:bg-slate-100 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#17243A] truncate">{chats[0].title}</p>
                          <p className="text-xs text-slate-500">
                            {chats[0].language === 'hi' ? 'Hindi' : 'English'} · {chats[0].messageCount} messages
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#1557B8] shrink-0" />
                      </Link>
                    </div>
                  )}

                  {appointments.length > 0 && (
                    <div className="bg-white rounded-3xl border border-slate-200/80 p-6">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-display font-bold text-base text-[#17243A]">Latest Request</h3>
                        <button
                          type="button"
                          onClick={() => setTab('appointments')}
                          className="text-xs font-semibold text-[#1557B8] hover:underline cursor-pointer"
                        >
                          See all
                        </button>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#F5F8FC]">
                        <p className="text-sm font-semibold text-[#17243A]">{appointments[0].doctorName}</p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {appointments[0].date} · {appointments[0].slot} · {appointments[0].status}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {tab === 'appointments' && (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#17243A]">Appointment Requests (Demo)</h2>
                <Link to="/doctors" className="text-sm font-semibold text-[#1557B8] hover:underline">
                  Find Doctors
                </Link>
              </div>
              {loading ? (
                <p className="text-sm text-slate-500 py-6">Loading appointments...</p>
              ) : appointments.length === 0 ? (
                <p className="text-sm text-slate-500 py-6">No sample appointments requested yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {appointments.map((a) => (
                    <div key={a.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="font-display font-semibold text-[#17243A]">{a.doctorName}</p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {a.specialty} · {a.date} · {a.slot} · {a.mode} · ₹{a.fee}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span
                          className={`text-xs font-semibold capitalize ${
                            a.status === 'cancelled' ? 'text-slate-400' : 'text-[#3F8022]'
                          }`}
                        >
                          {a.status}
                        </span>
                        {a.status === 'requested' && (
                          <button
                            type="button"
                            onClick={() => cancelAppointment(a.id)}
                            className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'orders' && (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#17243A]">Recent Medicine Orders (Simulated)</h2>
                <Link to="/pharmacy" className="text-sm font-semibold text-[#1557B8] hover:underline">
                  Order Medicine
                </Link>
              </div>
              {orders.length === 0 ? (
                <p className="text-sm text-slate-500 py-6">No simulated pharmacy orders placed yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {orders.map((o) => (
                    <div key={o.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#17243A]">{o.itemsSummary}</p>
                        <p className="text-xs text-slate-500 mt-0.5 font-mono-tabular">
                          Ref: {o.id} · Status: {o.status.replace('_', ' ')}
                        </p>
                        {o.requiresPrescription && o.prescriptionFileName && (
                          <p className="text-xs text-amber-800 mt-1 inline-flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            Rx attached: {o.prescriptionFileName}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <p className="font-mono-tabular font-bold text-[#17243A]">₹{o.total}</p>
                        {o.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={() => cancelOrder(o.id)}
                            className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'tips' && (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#17243A]">Saved Health Tips</h2>
                <Link to="/health-tips" className="text-sm font-semibold text-[#1557B8] hover:underline">
                  Browse Tips
                </Link>
              </div>
              {savedTips.length === 0 ? (
                <p className="text-sm text-slate-500 py-6">Bookmark tips from the Health Tips page to see them here.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {savedTips.map((t) => (
                    <div key={t.id} className="py-4 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-[#1557B8]">{t.category}</p>
                        <p className="font-display font-semibold text-[#17243A] mt-0.5">{t.title}</p>
                        <p className="text-xs text-slate-600 mt-1">{t.summary}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSavedTip(t.id)}
                        className="text-xs font-semibold text-slate-500 hover:text-red-700 shrink-0 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'chats' && (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#17243A]">AI Health Assistant History</h2>
                <Link to="/assistant" className="text-sm font-semibold text-[#1557B8] hover:underline">
                  New Chat
                </Link>
              </div>
              {chats.length === 0 ? (
                <p className="text-sm text-slate-500 py-6">No saved AI Health Assistant conversations yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {chats.map((c) => (
                    <div key={c.id} className="py-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-[#17243A] truncate">{c.title}</p>
                        <p className="text-xs text-slate-500">
                          {c.language === 'hi' ? 'Hindi' : 'English'} · {c.messageCount} messages
                        </p>
                      </div>
                      <Link
                        to={`/assistant?session=${encodeURIComponent(c.id)}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1557B8] hover:underline shrink-0"
                      >
                        Resume Chat
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
