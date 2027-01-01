import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  FileUp,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  X,
  Check,
} from 'lucide-react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, makeSafeId, OperationType, handleFirestoreError } from '../lib/firebase';
import { MEDICINE_CATALOG } from '../data/catalog';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const LOCAL_ORDERS_KEY = 'doctorji_demo_orders_v1';

export const PharmacyPage: React.FC = () => {
  const { items, itemCount, addItem, updateQty, removeItem, clearCart, subtotal, deliveryFee, total, requiresPrescription } =
    useCart();
  const { patient, canWriteFirestore } = useAuth();
  const cartRef = useRef<HTMLElement>(null);

  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'otc' | 'rx'>('all');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [prescriptionFile, setPrescriptionFile] = useState<string>('');
  const [justAddedId, setJustAddedId] = useState<string>('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState<{
    id: string;
    total: number;
    requiresRx: boolean;
    savedToCloud: boolean;
  } | null>(null);

  useEffect(() => {
    if (patient?.displayName && !customerName) {
      setCustomerName(patient.displayName);
    }
  }, [patient?.displayName, customerName]);

  const handleAddItem = (product: (typeof MEDICINE_CATALOG)[number]) => {
    addItem(product);
    setJustAddedId(product.id);
    setTimeout(() => setJustAddedId((prev) => (prev === product.id ? '' : prev)), 1200);
  };

  const handleRxFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Prescription file must be under 5 MB.');
      e.target.value = '';
      return;
    }
    setFormError('');
    setPrescriptionFile(file.name);
  };

  const filtered = MEDICINE_CATALOG.filter((med) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      med.name.toLowerCase().includes(q) ||
      med.category.toLowerCase().includes(q) ||
      med.manufacturer.toLowerCase().includes(q);
    const matchesMode =
      filterMode === 'all' ||
      (filterMode === 'otc' && !med.requiresPrescription) ||
      (filterMode === 'rx' && med.requiresPrescription);
    return matchesSearch && matchesMode;
  });

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (items.length === 0) {
      setFormError('Your cart is empty.');
      return;
    }
    if (customerName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (phone.trim().length < 8) {
      setFormError('Please enter a valid phone number.');
      return;
    }
    if (address.trim().length < 8) {
      setFormError('Please enter a complete delivery address.');
      return;
    }
    if (requiresPrescription && !prescriptionFile) {
      setFormError('A prescription file must be attached for prescription-only medicines.');
      return;
    }

    setSubmitting(true);
    const orderId = makeSafeId('ord');
    const itemsSummary = items
      .map((i) => `${i.product.name} x${i.quantity}`)
      .join(', ')
      .slice(0, 980);
    const orderStatus = requiresPrescription ? 'pending_verification' : 'demo_placed';
    const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);

    try {
      let savedToCloud = false;
      if (canWriteFirestore && patient?.uid) {
        const orderPath = `users/${patient.uid}/orders/${orderId}`;
        try {
          await setDoc(doc(db, orderPath), {
            ownerId: patient.uid,
            customerName: customerName.trim().slice(0, 120),
            phone: phone.trim().slice(0, 24),
            address: address.trim().slice(0, 400),
            subtotal,
            deliveryFee,
            total,
            itemCount: totalCount,
            itemsSummary,
            requiresPrescription,
            prescriptionFileName: prescriptionFile.slice(0, 200),
            status: orderStatus,
            isDemo: true,
            createdAt: serverTimestamp(),
          });
          savedToCloud = true;
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, orderPath);
        }
      } else {
        try {
          const prev = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]');
          prev.unshift({
            id: orderId,
            customerName: customerName.trim(),
            itemsSummary,
            total,
            requiresPrescription,
            prescriptionFileName: prescriptionFile,
            status: orderStatus,
            isDemo: true,
            createdAt: new Date().toISOString(),
          });
          localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(prev.slice(0, 20)));
        } catch {
          // ignore
        }
      }

      setOrderConfirmed({ id: orderId, total, requiresRx: requiresPrescription, savedToCloud });
      clearCart();
      setPrescriptionFile('');
      setAddress('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save simulated order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <section className="hero-mesh border-b border-slate-200/70">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#3F8022]">Simulated Pharmacy Checkout</p>
            <h1
              className="mt-2 font-display font-bold text-[#17243A] tracking-tight"
              style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)' }}
            >
              Order Medicine
            </h1>
            <p className="mt-3 text-[15.5px] text-slate-600 max-w-2xl leading-relaxed">
              Browse sample pharmacy essentials, attach a prescription for Rx-only products, and try our simulated checkout. No real payments or pharmacy dispatches occur in demo mode.
            </p>
          </div>
          {itemCount > 0 && (
            <button
              type="button"
              onClick={() => cartRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="lg:hidden inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1557B8] text-white text-sm font-semibold shrink-0 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              View Cart ({itemCount}) · ₹{total}
            </button>
          )}
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {orderConfirmed && (
          <div className="mb-8 p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-up">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-display font-bold text-base">
                  Simulated order recorded ({orderConfirmed.id})
                </p>
                <p className="text-sm mt-0.5">
                  Demo total: <span className="font-mono-tabular font-semibold">₹{orderConfirmed.total}</span>
                  {orderConfirmed.requiresRx
                    ? ' · Status: Pending prescription verification'
                    : ' · Status: Simulated order placed'}
                  {orderConfirmed.savedToCloud ? ' · Saved to your account' : ' · Saved locally'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {patient && (
                <Link to="/dashboard" className="text-sm font-semibold text-[#1557B8] hover:underline">
                  View in Dashboard
                </Link>
              )}
              <button
                type="button"
                onClick={() => setOrderConfirmed(null)}
                className="text-xs font-medium text-slate-600 hover:text-[#17243A] cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Catalog */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search medicines, categories, or brands..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1557B8]/25 focus:border-[#1557B8]"
                />
              </div>

              <div className="inline-flex p-1 bg-slate-200/70 rounded-xl shrink-0">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'otc', label: 'OTC' },
                  { id: 'rx', label: 'Rx Required' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterMode(tab.id as 'all' | 'otc' | 'rx')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      filterMode === tab.id ? 'bg-white text-[#1557B8] shadow-xs' : 'text-slate-600 hover:text-[#17243A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                <p className="font-display font-semibold text-[#17243A]">No medicines match your search.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setFilterMode('all');
                  }}
                  className="mt-2 text-sm font-semibold text-[#1557B8] hover:underline cursor-pointer"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {filtered.map((med) => {
                  const isAdded = justAddedId === med.id;
                  return (
                    <article
                      key={med.id}
                      className="card-lift bg-white rounded-2xl border border-slate-200/80 overflow-hidden flex flex-col justify-between"
                    >
                      {/* Clean Packaging Header Visual */}
                      <div>
                        <div
                          className="px-5 py-4 flex items-center justify-between border-b border-slate-100"
                          style={{
                            background: `linear-gradient(135deg, ${med.accentHex}14 0%, #FFFFFF 100%)`,
                          }}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="w-11 h-11 rounded-xl flex items-center justify-center font-display font-bold text-white text-sm shrink-0 shadow-xs"
                              style={{ backgroundColor: med.accentHex }}
                              aria-hidden="true"
                            >
                              {med.shortCode}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[11px] font-medium text-slate-500">{med.category}</p>
                              <p className="text-xs font-semibold text-[#17243A]">{med.form}</p>
                            </div>
                          </div>
                          <p className="font-mono-tabular text-lg font-semibold text-[#17243A]">₹{med.price}</p>
                        </div>

                        <div className="p-5 pb-3">
                          <h2 className="font-display font-bold text-base text-[#17243A] leading-snug">
                            {med.name}
                          </h2>
                          <p className="mt-1 text-xs text-slate-500">
                            {med.manufacturer} · {med.packSize}
                          </p>
                          <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">{med.description}</p>
                        </div>
                      </div>

                      <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                        <span
                          className={`text-xs font-semibold ${
                            med.requiresPrescription ? 'text-amber-800' : 'text-[#3F8022]'
                          }`}
                        >
                          {med.requiresPrescription ? 'Prescription required' : 'OTC item'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAddItem(med)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            isAdded ? 'bg-[#65B83D]' : 'bg-[#1557B8] hover:bg-[#10469A]'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              Added
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              Add to Cart
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Cart & Checkout */}
          <aside ref={cartRef} className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 p-6 lg:sticky lg:top-20 space-y-5 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-[#17243A] flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-[#1557B8]" />
                Your Cart
              </h2>
              {items.length > 0 ? (
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-medium text-slate-500 hover:text-red-700 cursor-pointer"
                >
                  Empty cart
                </button>
              ) : (
                <span className="font-mono-tabular text-xs font-medium text-slate-500">0 items</span>
              )}
            </div>

            {items.length === 0 ? (
              <p className="py-6 text-sm text-slate-500 text-center border-y border-slate-100">
                Add medicines from the catalog to begin simulated checkout.
              </p>
            ) : (
              <div className="space-y-3 border-y border-slate-100 py-4 max-h-64 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.product.id} className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#17243A] leading-tight">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 font-mono-tabular">
                        ₹{item.product.price} each
                        {item.product.requiresPrescription ? ' · Rx' : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(item.product.id, item.quantity - 1)}
                        aria-label={`Decrease quantity of ${item.product.name}`}
                        className="w-6 h-6 rounded border border-slate-300 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-5 text-center font-mono-tabular text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.product.id, item.quantity + 1)}
                        aria-label={`Increase quantity of ${item.product.name}`}
                        className="w-6 h-6 rounded border border-slate-300 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.product.id)}
                        aria-label={`Remove ${item.product.name}`}
                        className="ml-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono-tabular">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery (free ₹499+)</span>
                <span className="font-mono-tabular">{deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}</span>
              </div>
              <div className="flex justify-between font-bold text-[#17243A] pt-2 border-t border-slate-100 text-base">
                <span>Total (Demo)</span>
                <span className="font-mono-tabular">₹{total}</span>
              </div>
            </div>

            <form onSubmit={handleCheckout} className="space-y-3 pt-2">
              {requiresPrescription && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-amber-950 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                      Prescription required
                    </p>
                    {prescriptionFile && (
                      <button
                        type="button"
                        onClick={() => setPrescriptionFile('')}
                        aria-label="Remove prescription file"
                        className="text-amber-800 hover:text-red-700 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <label className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-white border border-dashed border-amber-400 text-xs font-semibold text-amber-900 cursor-pointer hover:bg-amber-50/50">
                    {prescriptionFile ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <FileUp className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span className="truncate">{prescriptionFile || 'Attach Prescription (JPG/PNG/PDF)'}</span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={handleRxFileChange}
                    />
                  </label>
                </div>
              )}

              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Full name"
                maxLength={120}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#1557B8]"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone number"
                maxLength={24}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#1557B8]"
              />
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Delivery address"
                maxLength={400}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#1557B8] resize-none"
              />

              {formError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="w-full py-3 rounded-xl bg-[#1557B8] hover:bg-[#10469A] disabled:opacity-50 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                {submitting ? 'Saving Demo Order...' : 'Place Simulated Order'}
              </button>
              <p className="text-[11px] text-center text-slate-500">
                Demo checkout only — no payment is charged.
              </p>
            </form>
          </aside>
        </div>
      </section>
    </div>
  );
};
