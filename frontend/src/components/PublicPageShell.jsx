import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Zap, Globe, ArrowRight, Menu, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import Footer from './Footer';

const NAV_ITEMS = [
  { to: '/marketplace', vi: 'Sàn giao dịch xe', en: 'Marketplace' },
  { to: '/about', vi: 'Về chúng tôi', en: 'About Us' },
  { to: '/terms', vi: 'Điều khoản', en: 'Terms' },
  { to: '/privacy', vi: 'Bảo mật & Pháp lý', en: 'Privacy & Legal' },
  { to: '/contact', vi: 'Liên hệ', en: 'Contact' },
];

export default function PublicPageShell({ children }) {
  const { lang, setLang } = useLanguage();
  const { user } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const vi = lang === 'vi';

  const navClass = ({ isActive }) =>
    `whitespace-nowrap inline-flex items-center min-h-[36px] px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all duration-150 ${
      isActive ? 'bg-teal-50 text-teal-900' : 'text-slate-700 hover:text-navy-900 hover:bg-slate-100'
    }`;

  const mobileNavClass = ({ isActive }) =>
    `flex items-center min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-bold transition-colors duration-150 ${
      isActive ? 'bg-teal-50 text-teal-900' : 'text-slate-700 hover:text-navy-900 hover:bg-slate-100'
    }`;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      <header className="border-b border-slate-200 sticky top-0 z-30 bg-white/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="group inline-flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-navy-950 border border-navy-800 group-hover:border-teal-500/60 flex items-center justify-center transition-colors duration-150">
              <Zap className="w-5 h-5 text-teal-400" aria-hidden="true" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight text-slate-900">CarFlow</span>
              <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                RWA
              </span>
            </div>
          </Link>

          <nav
            aria-label={vi ? 'Điều hướng chính' : 'Primary navigation'}
            className="hidden md:flex items-center gap-2"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} className={navClass}>
                {vi ? item.vi : item.en}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="lang-toggle"
              onClick={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
              className="min-h-[44px] sm:min-h-[36px] whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 cf-btn-press"
            >
              <Globe className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{vi ? 'Ngôn ngữ: ' : 'Lang: '}</span>
              <span>{lang.toUpperCase()}</span>
            </button>

            <Link
              to={user ? (user.role === 'OPERATOR' ? '/operations' : '/command-center') : '/login'}
              className="group hidden sm:inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs sm:text-sm font-bold shadow-sm cf-btn-press"
            >
              <span>{user ? (vi ? 'Vào hệ thống' : 'Open App') : vi ? 'Đăng nhập' : 'Sign In'}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              aria-label={vi ? 'Mở menu điều hướng' : 'Toggle navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 cf-btn-press"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label={vi ? 'Điều hướng di động' : 'Mobile navigation'}
            className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 shadow-sm cf-drawer-down"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavClass}
              >
                {vi ? item.vi : item.en}
              </NavLink>
            ))}
            <div className="pt-2 mt-2 border-t border-slate-200 sm:hidden">
              <Link
                to={user ? (user.role === 'OPERATOR' ? '/operations' : '/command-center') : '/login'}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-bold shadow-sm cf-btn-press"
              >
                <span>{user ? (vi ? 'Vào hệ thống' : 'Open App') : vi ? 'Đăng nhập / Đăng ký' : 'Sign In / Register'}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <div key={location.pathname} className="cf-page-in">
          {children}
        </div>
      </main>

      <Footer variant="full" />
    </div>
  );
}
