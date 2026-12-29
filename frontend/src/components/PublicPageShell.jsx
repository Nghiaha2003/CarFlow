import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Zap, Globe, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import Footer from './Footer';

export default function PublicPageShell({ children }) {
  const { lang, setLang } = useLanguage();
  const { user } = useAuth();
  const vi = lang === 'vi';

  const navClass = ({ isActive }) =>
    `inline-flex items-center min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition ${
      isActive ? 'bg-white/10 text-teal-300' : 'text-slate-300 hover:text-white hover:bg-white/5'
    }`;

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 flex flex-col">
      <header className="border-b border-white/10 sticky top-0 z-30 bg-navy-950/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="inline-flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">
              <Zap className="w-5 h-5 text-teal-400" aria-hidden="true" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight text-slate-100">CarFlow</span>
              <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-teal-400/10 text-teal-300 border border-teal-400/30">
                RWA
              </span>
            </div>
          </Link>

          <nav
            aria-label={vi ? 'Điều hướng chính' : 'Primary navigation'}
            className="hidden md:flex items-center gap-1"
          >
            <NavLink to="/marketplace" className={navClass}>
              {vi ? 'Sàn giao dịch xe' : 'Marketplace'}
            </NavLink>
            <NavLink to="/about" className={navClass}>
              {vi ? 'Về chúng tôi' : 'About Us'}
            </NavLink>
            <NavLink to="/terms" className={navClass}>
              {vi ? 'Điều khoản' : 'Terms'}
            </NavLink>
            <NavLink to="/privacy" className={navClass}>
              {vi ? 'Bảo mật & Pháp lý' : 'Privacy & Legal'}
            </NavLink>
            <NavLink to="/contact" className={navClass}>
              {vi ? 'Liên hệ' : 'Contact'}
            </NavLink>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="lang-toggle"
              onClick={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
              className="min-h-[44px] sm:min-h-[36px] whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 transition"
            >
              <Globe className="w-3.5 h-3.5 text-teal-400 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{vi ? 'Ngôn ngữ: ' : 'Lang: '}</span>
              <span>{lang.toUpperCase()}</span>
            </button>

            <Link
              to={user ? (user.role === 'OPERATOR' ? '/operations' : '/command-center') : '/login'}
              className="min-h-[44px] sm:min-h-[36px] whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 text-navy-950 text-xs sm:text-sm font-extrabold transition"
            >
              <span>{user ? (vi ? 'Vào hệ thống' : 'Open App') : vi ? 'Đăng nhập' : 'Sign In'}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <Footer variant="full" />
    </div>
  );
}
