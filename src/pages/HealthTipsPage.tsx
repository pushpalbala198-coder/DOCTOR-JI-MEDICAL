import React, { useState, useEffect } from 'react';
import { Sparkles, Search, Bookmark, BookmarkCheck, X, AlertTriangle, Copy, Check } from 'lucide-react';
import { collection, doc, getDocs, setDoc, deleteDoc, query, where, limit, serverTimestamp } from 'firebase/firestore';
import { db, makeSafeId, OperationType, handleFirestoreError } from '../lib/firebase';
import { CURATED_HEALTH_TIPS, HEALTH_CATEGORIES, HealthTipItem } from '../data/catalog';
import { useAuth } from '../context/AuthContext';

const LOCAL_SAVED_KEY = 'doctorji_saved_tips_v1';

export const HealthTipsPage: React.FC = () => {
  const { patient, canWriteFirestore } = useAuth();
  const [tips, setTips] = useState<HealthTipItem[]>(CURATED_HEALTH_TIPS);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [savedIds, setSavedIds] = useState<Record<string, string>>({}); // title -> docId
  const [savedItems, setSavedItems] = useState<HealthTipItem[]>([]);
  const [activeTip, setActiveTip] = useState<HealthTipItem | null>(null);
  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function loadSaved() {
      if (canWriteFirestore && patient?.uid) {
        const path = `users/${patient.uid}/savedTips`;
        try {
          const snap = await getDocs(
            query(collection(db, path), where('ownerId', '==', patient.uid), limit(50))
          );
          if (!cancelled) {
            const map: Record<string, string> = {};
            const list: HealthTipItem[] = [];
            snap.docs.forEach((d) => {
              const data = d.data();
              const title = String(data.title || '');
              if (title) {
                map[title] = d.id;
                list.push({
                  id: d.id,
                  title,
                  category: (String(data.category || 'General Health') as HealthTipItem['category']),
                  summary: String(data.summary || ''),
                  details: String(data.details || ''),
                  keyTakeaway: '',
                  source: data.source === 'ai' ? 'ai' : 'curated',
                });
              }
            });
            setSavedIds(map);
            setSavedItems(list);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, path);
        }
      } else {
        try {
          const saved = JSON.parse(localStorage.getItem(LOCAL_SAVED_KEY) || '[]') as HealthTipItem[];
          const map: Record<string, string> = {};
          saved.forEach((t) => {
            map[t.title] = t.id;
          });
          if (!cancelled) {
            setSavedIds(map);
            setSavedItems(saved);
          }
        } catch {
          // ignore
        }
      }
    }
    loadSaved();
    return () => {
      cancelled = true;
    };
  }, [canWriteFirestore, patient?.uid]);

  const toggleSaveTip = async (tip: HealthTipItem) => {
    const existingDocId = savedIds[tip.title];
    if (existingDocId) {
      setSavedIds((prev) => {
        const next = { ...prev };
        delete next[tip.title];
        return next;
      });
      setSavedItems((prev) => prev.filter((t) => t.title !== tip.title));

      if (canWriteFirestore && patient?.uid) {
        try {
          await deleteDoc(doc(db, `users/${patient.uid}/savedTips`, existingDocId));
        } catch (err) {
          console.error('Failed to remove saved tip:', err);
        }
      } else {
        try {
          const prev = JSON.parse(localStorage.getItem(LOCAL_SAVED_KEY) || '[]') as HealthTipItem[];
          localStorage.setItem(
            LOCAL_SAVED_KEY,
            JSON.stringify(prev.filter((t) => t.title !== tip.title))
          );
        } catch {
          // ignore
        }
      }
      return;
    }

    const tipDocId = makeSafeId('tip');
    setSavedIds((prev) => ({ ...prev, [tip.title]: tipDocId }));
    setSavedItems((prev) => [{ ...tip, id: tipDocId }, ...prev]);

    const detailsToSave = tip.keyTakeaway
      ? `${tip.details}\n\nTakeaway: ${tip.keyTakeaway}`
      : tip.details;

    if (canWriteFirestore && patient?.uid) {
      const path = `users/${patient.uid}/savedTips/${tipDocId}`;
      try {
        await setDoc(doc(db, path), {
          ownerId: patient.uid,
          title: tip.title.slice(0, 160),
          category: tip.category.slice(0, 60),
          summary: tip.summary.slice(0, 400),
          details: detailsToSave.slice(0, 2000),
          source: tip.source,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    } else {
      try {
        const prev = JSON.parse(localStorage.getItem(LOCAL_SAVED_KEY) || '[]') as HealthTipItem[];
        localStorage.setItem(LOCAL_SAVED_KEY, JSON.stringify([{ ...tip, id: tipDocId }, ...prev].slice(0, 40)));
      } catch {
        // ignore
      }
    }
  };

  const handleGenerateTip = async () => {
    setGenerating(true);
    setError('');
    try {
      const targetCat = category === 'All' || category === 'Saved' ? 'General Health' : category;
      const res = await fetch('/api/ai/health-tip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: targetCat,
          existingTitles: tips.map((t) => t.title),
        }),
      });
      const data = (await res.json()) as {
        tip?: Omit<HealthTipItem, 'id' | 'source'>;
        error?: string;
      };
      if (!res.ok || !data.tip) {
        throw new Error(data.error || 'Could not generate a new health tip.');
      }
      const newTip: HealthTipItem = {
        ...data.tip,
        keyTakeaway: data.tip.keyTakeaway || '',
        id: makeSafeId('aitip'),
        source: 'ai',
      };
      setTips((prev) => [newTip, ...prev]);
      if (category === 'Saved') setCategory('All');
      setActiveTip(newTip);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate a tip right now.');
    } finally {
      setGenerating(false);
    }
  };

  const copyTip = async (tip: HealthTipItem) => {
    try {
      const text = `${tip.title}\n\n${tip.details}${tip.keyTakeaway ? `\n\nTakeaway: ${tip.keyTakeaway}` : ''}`;
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const pool = category === 'Saved' ? savedItems : tips;
  const filtered = pool.filter((t) => {
    const matchesCat = category === 'All' || category === 'Saved' || t.category === category;
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.summary.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  const savedCount = Object.keys(savedIds).length;

  return (
    <div className="w-full">
      <section className="hero-mesh border-b border-slate-200/70">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-sm font-semibold text-[#3F8022]">Daily Health Education</p>
            <h1
              className="mt-2 font-display font-bold text-[#17243A] tracking-tight"
              style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)' }}
            >
              Health Tips
            </h1>
            <p className="mt-3 text-[15.5px] text-slate-600 max-w-2xl leading-relaxed">
              Practical, evidence-informed everyday habits across nutrition, sleep, movement, hydration, and preventive wellness.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerateTip}
            disabled={generating}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1557B8] hover:bg-[#10469A] disabled:opacity-60 text-white font-semibold text-sm transition-colors shadow-sm shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            {generating ? 'Generating Tip...' : 'Get New Health Tip'}
          </button>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-col gap-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search health tips..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1557B8]/25 focus:border-[#1557B8]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {['All', ...HEALTH_CATEGORIES, 'Saved'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  category === cat
                    ? cat === 'Saved'
                      ? 'bg-[#65B83D] text-white'
                      : 'bg-[#1557B8] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-[#1557B8]/40 hover:text-[#1557B8]'
                }`}
              >
                {cat === 'Saved' ? `Saved (${savedCount})` : cat}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
            <p className="font-display font-semibold text-[#17243A]">
              {category === 'Saved'
                ? 'No saved tips yet.'
                : 'No health tips match your filter.'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {category === 'Saved'
                ? 'Tap the bookmark icon on any tip to keep it here for quick reference.'
                : 'Try clearing your search or switching categories.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((tip) => {
              const isSaved = Boolean(savedIds[tip.title]);
              return (
                <article
                  key={tip.id}
                  className="card-lift bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-medium text-[#1557B8]">
                        {tip.category}
                        {tip.source === 'ai' ? ' · Fresh AI Tip' : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSaveTip(tip)}
                        aria-label={isSaved ? 'Remove from favourites' : 'Save to favourites'}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          isSaved
                            ? 'text-[#3F8022] bg-[#65B83D]/15'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-[#1557B8]'
                        }`}
                      >
                        {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                      </button>
                    </div>
                    <h2 className="mt-3 font-display font-bold text-lg text-[#17243A] leading-snug">
                      {tip.title}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{tip.summary}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setCopied(false);
                        setActiveTip(tip);
                      }}
                      className="text-sm font-semibold text-[#1557B8] hover:underline cursor-pointer"
                    >
                      Read more
                    </button>
                    <span className="text-xs text-slate-400">{isSaved ? 'Saved' : 'Educational'}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {activeTip && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeTip.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setActiveTip(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-7 shadow-2xl space-y-4 animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#1557B8]">
                  {activeTip.category}
                  {activeTip.source === 'ai' ? ' · Generated with AI' : ' · Curated Tip'}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#17243A]">{activeTip.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTip(null)}
                aria-label="Close health tip details"
                className="p-1.5 rounded-lg hover:bg-slate-100 shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{activeTip.details}</p>
            {activeTip.keyTakeaway && (
              <div className="p-4 rounded-xl bg-[#F5F8FC] text-sm text-[#17243A]">
                <strong className="text-[#3F8022]">Key takeaway:</strong> {activeTip.keyTakeaway}
              </div>
            )}
            <p className="text-[11px] text-slate-500">
              General educational information only — not a medical diagnosis or personalized prescription.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleSaveTip(activeTip)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-[#17243A] hover:bg-slate-50 cursor-pointer"
                >
                  {savedIds[activeTip.title] ? (
                    <>
                      <BookmarkCheck className="w-4 h-4 text-[#3F8022]" /> Saved
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" /> Save
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => copyTip(activeTip)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#3F8022]" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" /> Copy
                    </>
                  )}
                </button>
              </div>
              <button
                type="button"
                onClick={() => setActiveTip(null)}
                className="px-5 py-2 rounded-xl bg-[#1557B8] text-white text-sm font-semibold hover:bg-[#10469A] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
