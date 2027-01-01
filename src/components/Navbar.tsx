import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, PhoneCall, ShoppingBag, LayoutDashboard } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Services' },
  { to: '/doctors', label: 'Find Doctors' },
  { to: '/assistant', label: 'AI Assistant' },
  { to: '/health-tips', label: 'Health Tips' },
  { to: '/contact', label: 'Contact Us' },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { patient } = useAuth();
  const { itemCount } = useCart();
  const location = useLocation();

  const isEmergencyActive = location.pathname === '/emergency';

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `relative text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 py-1 ${
      isActive
        ? 'text-[#1557B8] after:content-[""] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#1557B8] after:rounded-full'
        : 'text-[#3A4A63] hover:text-[#1557B8]'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" onClick={() => setMobileOpen(false)} className="whitespace-nowrap shrink-0">
          <BrandLogo compact />
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden xl:flex items-center gap-5">
          {NAV_LINKS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
          <NavLink
            to="/emergency"
            className={`inline-flex items-center gap-1.5 text-[13.5px] font-semibold whitespace-nowrap shrink-0 px-2.5 py-1 rounded-md transition-colors ${
              isEmergencyActive
                ? 'bg-red-600 text-white'
                : 'text-red-700 hover:bg-red-50'
            }`}
          >
            <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
            Emergency
          </NavLink>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden xl:flex items-center gap-3 shrink-0">
          {itemCount > 0 && (
            <Link
              to="/pharmacy"
              aria-label={`Medicine cart with ${itemCount} items`}
              className="relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium text-[#17243A] hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4 text-[#1557B8]" />
              <span className="font-mono-tabular text-xs font-semibold">{itemCount}</span>
            </Link>
          )}
          {patient ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[13.5px] font-semibold text-white bg-[#1557B8] hover:bg-[#10469A] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-[13.5px] font-semibold text-[#17243A] hover:text-[#1557B8] px-2.5 py-2 whitespace-nowrap shrink-0 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center justify-center px-4 py-2 text-[13.5px] font-semibold text-white bg-[#1557B8] hover:bg-[#10469A] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Tablet/Mobile Right Controls */}
        <div className="flex xl:hidden items-center gap-2 shrink-0">
          <Link
            to="/emergency"
            aria-label="Emergency help"
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 transition-colors whitespace-nowrap shrink-0"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            112
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#17243A] hover:bg-slate-100 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 shadow-lg">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-lg text-[15px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#1557B8]/10 text-[#1557B8]'
                      : 'text-[#17243A] hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/scanner"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `px-3 py-2.5 rounded-lg text-[15px] font-medium transition-colors ${
                  isActive
                    ? 'bg-[#1557B8]/10 text-[#1557B8]'
                    : 'text-[#17243A] hover:bg-slate-50'
                }`
              }
            >
              Medicine Scanner
            </NavLink>
            <NavLink
              to="/pharmacy"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `px-3 py-2.5 rounded-lg text-[15px] font-medium transition-colors flex items-center justify-between ${
                  isActive
                    ? 'bg-[#1557B8]/10 text-[#1557B8]'
                    : 'text-[#17243A] hover:bg-slate-50'
                }`
              }
            >
              <span>Order Medicine</span>
              {itemCount > 0 && (
                <span className="font-mono-tabular text-xs font-semibold text-[#1557B8]">
                  {itemCount} in cart
                </span>
              )}
            </NavLink>
            <NavLink
              to="/emergency"
              onClick={() => setMobileOpen(false)}
              className="mt-1 px-3 py-2.5 rounded-lg text-[15px] font-semibold text-red-700 bg-red-50 flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4" />
              Emergency Assistance (112)
            </NavLink>
          </nav>

          <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col gap-2">
            {patient ? (
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="w-full py-2.5 px-4 rounded-lg bg-[#1557B8] text-white text-center font-semibold text-sm"
              >
                Open Patient Dashboard
              </Link>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-4 rounded-lg border border-slate-300 text-[#17243A] text-center font-semibold text-sm"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-4 rounded-lg bg-[#1557B8] text-white text-center font-semibold text-sm"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
