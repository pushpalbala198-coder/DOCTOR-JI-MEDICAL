import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Send,
  Plus,
  Trash2,
  Bot,
  User,
  Globe,
  AlertTriangle,
  MessageSquare,
  History,
  X,
  Copy,
  Check,
  RotateCcw,
} from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  updateDoc,
  query,
  orderBy,
  limit,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db, makeSafeId, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface SessionSummary {
  id: string;
  title: string;
  language: 'en' | 'hi';
  lastMessage: string;
  messageCount: number;
}

const LOCAL_SESSIONS_KEY = 'doctorji_chat_sessions_v1';

const SUGGESTIONS_EN = [
  'What could cause a mild headache and tiredness?',
  'How can I stay hydrated during a mild fever?',
  'When should a cough be evaluated by a doctor?',
  'What warning signs require emergency care?',
];

const SUGGESTIONS_HI = [
  'हल्के सिरदर्द और थकान के सामान्य कारण क्या हो सकते हैं?',
  'हल्के बुखार में शरीर को हाइड्रेटेड कैसे रखें?',
  'खांसी कब डॉक्टर को दिखानी चाहिए?',
  'किन लक्षणों में तुरंत आपातकालीन सहायता लेनी चाहिए?',
];

function renderSafeFormattedText(text: string) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-[14.5px] leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
          const headingText = trimmed.replace(/^#{2,3}\s+/, '').replace(/\*\*/g, '');
          return (
            <h4 key={idx} className="font-display font-semibold text-[15px] text-[#17243A] pt-1.5">
              {headingText}
            </h4>
          );
        }

        const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('* ');
        const clean = isBullet ? trimmed.slice(2) : trimmed;
        const parts = clean.split(/(\*\*[^*]+\*\*)/g);
        const rendered = parts.map((part, pIdx) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={pIdx} className="font-semibold text-[#17243A]">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <React.Fragment key={pIdx}>{part}</React.Fragment>
          )
        );

        if (isBullet) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#1557B8] shrink-0" aria-hidden="true" />
              <span>{rendered}</span>
            </div>
          );
        }
        return <p key={idx}>{rendered}</p>;
      })}
    </div>
  );
}

export const AssistantPage: React.FC = () => {
  const { patient, canWriteFirestore } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSessionId = searchParams.get('session') || '';

  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastFailedText, setLastFailedText] = useState('');
  const [copiedId, setCopiedId] = useState<string>('');
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const autoOpenedRef = useRef(false);

  const loadLocalSessions = useCallback(() => {
    try {
      const raw = localStorage.getItem(LOCAL_SESSIONS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { sessions: SessionSummary[]; messagesById: Record<string, ChatMsg[]> };
        return {
          sessions: parsed.sessions || [],
          messagesById: parsed.messagesById || {},
        };
      }
    } catch {
      // ignore
    }
    return { sessions: [] as SessionSummary[], messagesById: {} as Record<string, ChatMsg[]> };
  }, []);

  const saveLocalState = useCallback(
    (nextSessions: SessionSummary[], sessionId: string, msgs: ChatMsg[]) => {
      try {
        const current = loadLocalSessions();
        const updated = {
          sessions: nextSessions,
          messagesById: { ...current.messagesById, [sessionId]: msgs },
        };
        localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
    },
    [loadLocalSessions]
  );

  const selectSession = useCallback(
    async (session: SessionSummary) => {
      setActiveSessionId(session.id);
      setLanguage(session.language);
      setError('');
      setLastFailedText('');
      setHistoryDrawerOpen(false);
      setSearchParams({ session: session.id }, { replace: true });

      if (canWriteFirestore && patient?.uid) {
        const path = `users/${patient.uid}/chatSessions/${session.id}/messages`;
        try {
          const q = query(
            collection(db, path),
            where('ownerId', '==', patient.uid),
            orderBy('createdAt', 'asc'),
            limit(60)
          );
          const snap = await getDocs(q);
          setMessages(
            snap.docs.map((d) => ({
              id: d.id,
              role: d.data().role === 'assistant' ? 'assistant' : 'user',
              content: String(d.data().content || ''),
            }))
          );
        } catch {
          try {
            const snap = await getDocs(
              query(collection(db, path), where('ownerId', '==', patient.uid), limit(60))
            );
            setMessages(
              snap.docs.map((d) => ({
                id: d.id,
                role: d.data().role === 'assistant' ? 'assistant' : 'user',
                content: String(d.data().content || ''),
              }))
            );
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, path);
          }
        }
      } else {
        const local = loadLocalSessions();
        setMessages(local.messagesById[session.id] || []);
      }
    },
    [canWriteFirestore, patient?.uid, loadLocalSessions, setSearchParams]
  );

  useEffect(() => {
    let cancelled = false;
    async function init() {
      let loaded: SessionSummary[] = [];
      if (canWriteFirestore && patient?.uid) {
        const path = `users/${patient.uid}/chatSessions`;
        try {
          const q = query(
            collection(db, path),
            where('ownerId', '==', patient.uid),
            limit(25)
          );
          const snap = await getDocs(q);
          loaded = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title || 'Health Chat'),
              language: data.language === 'hi' ? 'hi' : 'en',
              lastMessage: String(data.lastMessage || ''),
              messageCount: Number(data.messageCount || 0),
            };
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, path);
        }
      } else {
        loaded = loadLocalSessions().sessions;
      }

      if (!cancelled) {
        setSessions(loaded);
        if (requestedSessionId && !autoOpenedRef.current) {
          const match = loaded.find((s) => s.id === requestedSessionId);
          if (match) {
            autoOpenedRef.current = true;
            await selectSession(match);
          }
        }
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [canWriteFirestore, patient?.uid, loadLocalSessions, requestedSessionId, selectSession]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleNewConversation = () => {
    setActiveSessionId('');
    setMessages([]);
    setError('');
    setLastFailedText('');
    setInput('');
    setHistoryDrawerOpen(false);
    setSearchParams({}, { replace: true });
  };

  const handleClearChat = async () => {
    if (!activeSessionId) {
      setMessages([]);
      setError('');
      setLastFailedText('');
      return;
    }

    const sessionToRemove = activeSessionId;
    setMessages([]);
    setActiveSessionId('');
    setError('');
    setLastFailedText('');
    setSearchParams({}, { replace: true });
    const remaining = sessions.filter((s) => s.id !== sessionToRemove);
    setSessions(remaining);

    if (canWriteFirestore && patient?.uid) {
      const sPath = `users/${patient.uid}/chatSessions/${sessionToRemove}`;
      try {
        await deleteDoc(doc(db, sPath));
      } catch (err) {
        console.error('Could not delete chat session:', err);
      }
    } else {
      try {
        const local = loadLocalSessions();
        delete local.messagesById[sessionToRemove];
        localStorage.setItem(
          LOCAL_SESSIONS_KEY,
          JSON.stringify({ sessions: remaining, messagesById: local.messagesById })
        );
      } catch {
        // ignore
      }
    }
  };

  const copyMessage = async (msg: ChatMsg) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId((prev) => (prev === msg.id ? '' : prev)), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const sendMessage = async (textOverride?: string, isRetry = false) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    setError('');
    setLastFailedText('');
    if (!isRetry) setInput('');

    let sessionId = activeSessionId;
    const isNewSession = !sessionId;
    if (isNewSession) {
      sessionId = makeSafeId('chat');
      setActiveSessionId(sessionId);
    }

    const userMsg: ChatMsg = { id: makeSafeId('u'), role: 'user', content: text };
    const baseMessages = isRetry ? messages.slice(0, -1) : messages;
    const updatedMessages = [...baseMessages, userMsg];
    setMessages(updatedMessages);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({ role: m.role, content: m.content })),
          language,
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Could not reach the AI Health Assistant.');
      }

      const aiMsg: ChatMsg = { id: makeSafeId('a'), role: 'assistant', content: data.reply };
      const finalMessages = [...updatedMessages, aiMsg];
      setMessages(finalMessages);

      const titleText = (
        isNewSession ? text : sessions.find((s) => s.id === sessionId)?.title || text
      ).slice(0, 120);
      const summary: SessionSummary = {
        id: sessionId,
        title: titleText,
        language,
        lastMessage: data.reply.slice(0, 220),
        messageCount: finalMessages.length,
      };

      const nextSessions = [summary, ...sessions.filter((s) => s.id !== sessionId)].slice(0, 20);
      setSessions(nextSessions);

      if (canWriteFirestore && patient?.uid) {
        const sPath = `users/${patient.uid}/chatSessions/${sessionId}`;
        try {
          if (isNewSession) {
            await setDoc(doc(db, sPath), {
              ownerId: patient.uid,
              title: titleText,
              language,
              lastMessage: summary.lastMessage,
              messageCount: finalMessages.length,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } else {
            await updateDoc(doc(db, sPath), {
              title: titleText,
              language,
              lastMessage: summary.lastMessage,
              messageCount: finalMessages.length,
              updatedAt: serverTimestamp(),
            });
          }
          await setDoc(doc(db, `${sPath}/messages`, userMsg.id), {
            ownerId: patient.uid,
            role: 'user',
            content: userMsg.content.slice(0, 6000),
            createdAt: serverTimestamp(),
          });
          await setDoc(doc(db, `${sPath}/messages`, aiMsg.id), {
            ownerId: patient.uid,
            role: 'assistant',
            content: aiMsg.content.slice(0, 6000),
            createdAt: serverTimestamp(),
          });
        } catch (fsErr) {
          console.error('Failed to persist chat message to Firestore:', fsErr);
        }
      } else {
        saveLocalState(nextSessions, sessionId, finalMessages);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setLastFailedText(text);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = language === 'hi' ? SUGGESTIONS_HI : SUGGESTIONS_EN;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-200/80 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleNewConversation}
          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#1557B8] hover:bg-[#10469A] text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Chat
        </button>
        <button
          type="button"
          onClick={() => setHistoryDrawerOpen(false)}
          className="lg:hidden p-2 rounded-lg hover:bg-slate-100"
          aria-label="Close chat history"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        <p className="px-2 pb-1 text-xs font-medium text-slate-500">
          {canWriteFirestore ? 'Saved History' : 'Recent Local Chats'}
        </p>
        {sessions.length === 0 ? (
          <p className="px-2 py-4 text-xs text-slate-400 leading-relaxed">
            Your conversations will appear here after you send a message.
          </p>
        ) : (
          sessions.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => selectSession(s)}
              className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors flex items-start gap-2.5 cursor-pointer ${
                activeSessionId === s.id
                  ? 'bg-[#1557B8]/10 text-[#1557B8]'
                  : 'hover:bg-slate-100 text-[#17243A]'
              }`}
            >
              <MessageSquare className="w-4 h-4 mt-0.5 shrink-0 opacity-70" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold truncate">{s.title}</p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                  {s.language === 'hi' ? 'Hindi' : 'English'} · {s.messageCount} msgs
                </p>
              </div>
            </button>
          ))
        )}
      </div>

      <div className="p-3.5 border-t border-slate-200/80 text-[11px] text-slate-500 leading-relaxed bg-white/60">
        Urgent symptoms? In India dial <a href="tel:112" className="font-semibold text-red-700 underline">112</a> or visit the nearest hospital.
      </div>
    </div>
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      {/* Safety Disclaimer */}
      <div className="mb-4 rounded-2xl bg-amber-50 border border-amber-200/90 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-950">
        <div className="flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p>
            <strong>Educational guidance only:</strong> DOCTOR-JI AI does not diagnose illnesses, prescribe medicines, or suggest prescription dosages. It is not a substitute for professional medical advice.
          </p>
        </div>
        <Link to="/emergency" className="font-semibold text-red-700 hover:underline whitespace-nowrap shrink-0">
          Emergency Help (112)
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 h-[calc(100vh-195px)] min-h-[540px] max-h-[760px]">
        {/* Desktop History Sidebar */}
        <aside className="hidden lg:flex lg:col-span-3 flex-col border-r border-slate-200/80 bg-[#F9FBFD] min-h-0">
          {sidebarContent}
        </aside>

        {/* Mobile History Drawer */}
        {historyDrawerOpen && (
          <div
            className="lg:hidden fixed inset-0 z-50 bg-slate-950/50 flex"
            onClick={() => setHistoryDrawerOpen(false)}
          >
            <div className="w-72 max-w-[82vw] bg-white h-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
              {sidebarContent}
            </div>
          </div>
        )}

        {/* Main Chat Area */}
        <section className="lg:col-span-9 flex flex-col min-h-0 h-full">
          {/* Chat Header */}
          <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3 bg-white shrink-0">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setHistoryDrawerOpen(true)}
                aria-label="Open chat history"
                className="lg:hidden p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <History className="w-4 h-4 text-[#17243A]" />
              </button>
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1557B8] to-[#2563EB] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Bot className="w-5 h-5" />
              </span>
              <div>
                <h1 className="font-display font-bold text-base text-[#17243A] leading-tight">
                  DOCTOR-JI AI Health Assistant
                </h1>
                <p className="text-xs text-slate-500">
                  {language === 'hi' ? 'सामान्य स्वास्थ्य जानकारी (हिंदी)' : 'General health education (English)'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg" role="group" aria-label="Language selector">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    language === 'en' ? 'bg-white text-[#1557B8] shadow-xs' : 'text-slate-600 hover:text-[#17243A]'
                  }`}
                >
                  <Globe className="w-3 h-3" />
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('hi')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    language === 'hi' ? 'bg-white text-[#1557B8] shadow-xs' : 'text-slate-600 hover:text-[#17243A]'
                  }`}
                >
                  हिंदी
                </button>
              </div>

              <button
                type="button"
                onClick={handleClearChat}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-red-700 transition-colors cursor-pointer"
                title="Clear current conversation"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5 bg-[#F5F8FC]/60">
            {messages.length === 0 ? (
              <div className="max-w-2xl mx-auto py-8 text-center animate-fade-up">
                <span className="w-14 h-14 rounded-2xl bg-[#1557B8]/10 text-[#1557B8] mx-auto flex items-center justify-center">
                  <Bot className="w-7 h-7" />
                </span>
                <h2 className="mt-4 font-display text-2xl font-bold text-[#17243A]">
                  {language === 'hi' ? 'आज मैं आपकी क्या मदद कर सकता हूँ?' : 'How can I help with your health question today?'}
                </h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-lg mx-auto">
                  {language === 'hi'
                    ? 'लक्षणों के बारे में पूछें, सामान्य देखभाल जानें, या डॉक्टर से मिलने के सही समय को समझें।'
                    : 'Describe symptoms, ask general wellness questions, or learn when to consult a qualified doctor.'}
                </p>

                <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                  {suggestions.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="card-lift p-3.5 rounded-xl bg-white border border-slate-200/80 hover:border-[#1557B8]/40 text-sm text-[#17243A] transition-all cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 animate-fade-up ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <span className="w-8 h-8 rounded-lg bg-[#1557B8] text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-4 h-4" />
                    </span>
                  )}
                  <div className={`max-w-[85%] sm:max-w-[75%] group ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
                    <div
                      className={`rounded-2xl px-4 py-3 ${
                        msg.role === 'user'
                          ? 'bg-[#1557B8] text-white rounded-tr-sm'
                          : 'bg-white text-[#17243A] border border-slate-200/80 rounded-tl-sm shadow-2xs'
                      }`}
                    >
                      {msg.role === 'assistant' ? (
                        renderSafeFormattedText(msg.content)
                      ) : (
                        <p className="text-[14.5px] leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                      )}
                    </div>
                    {msg.role === 'assistant' && (
                      <button
                        type="button"
                        onClick={() => copyMessage(msg)}
                        className="mt-1 ml-1 inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-[#1557B8] transition-colors cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-[#3F8022]" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" /> Copy
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  {msg.role === 'user' && (
                    <span className="w-8 h-8 rounded-lg bg-[#65B83D]/20 text-[#3F8022] flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-4 h-4" />
                    </span>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-[#1557B8] text-white flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </span>
                <div className="bg-white border border-slate-200/80 rounded-2xl rounded-tl-sm px-4 py-3.5 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#1557B8]/70 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-[#1557B8]/70 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-[#1557B8]/70 animate-bounce" style={{ animationDelay: '300ms' }} />
                  <span className="text-xs text-slate-400 ml-1">
                    {language === 'hi' ? 'सोच रहा है...' : 'Thinking...'}
                  </span>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
                {lastFailedText && (
                  <button
                    type="button"
                    onClick={() => sendMessage(lastFailedText, true)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white border border-red-200 text-xs font-semibold text-red-800 hover:bg-red-100/50 cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Retry
                  </button>
                )}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3.5 sm:p-4 bg-white border-t border-slate-200/80 flex items-end gap-2.5 shrink-0"
          >
            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder={
                language === 'hi'
                  ? 'अपने लक्षण या स्वास्थ्य प्रश्न लिखें...'
                  : 'Ask a health question or describe your symptoms...'
              }
              className="flex-1 resize-none px-4 py-3 rounded-xl border border-slate-300 bg-[#F9FBFD] focus:bg-white text-[14.5px] text-[#17243A] focus:outline-none focus:ring-2 focus:ring-[#1557B8]/25 focus:border-[#1557B8] max-h-32"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="h-[46px] px-5 rounded-xl bg-[#1557B8] hover:bg-[#10469A] disabled:opacity-50 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
