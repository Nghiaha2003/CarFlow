import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  Activity,
  LayoutGrid,
  Car,
  Wallet,
  FileCheck2,
  Wrench,
  ArrowLeftRight,
  BarChart3,
  ShieldCheck,
  Search,
  Globe,
  Zap,
  Menu,
  X,
  UserCheck,
  LogOut,
  LogIn,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import Footer from './Footer';

export default function Layout({ children }) {
  const { lang, setLang, t } = useLanguage();
  const { user, logout, linkWallet } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const activeWallet = user?.walletAddress || null;

  const handleWalletAction = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        if (accounts?.[0]) {
          await linkWallet(accounts[0]);
          return;
        }
      } catch {
        // fallback to account page
      }
    }
    navigate('/account');
  };

  const navItems = [
    { to: '/progress', icon: Activity, label: t.progressTracker, roles: ['ADMIN'] },
    {
      to: '/account',
      icon: UserCheck,
      label: lang === 'vi' ? 'Tài khoản & KYC' : 'Account & KYC',
      roles: ['ADMIN', 'OWNER', 'INVESTOR', 'OPERATOR'],
    },
    {
      to: '/command-center',
      icon: LayoutGrid,
      label: t.commandCenter,
      public: true,
      roles: ['ADMIN', 'OWNER', 'INVESTOR'],
    },
    {
      to: '/marketplace',
      icon: Car,
      label: t.marketplace,
      public: true,
      roles: ['ADMIN', 'OWNER', 'INVESTOR', 'OPERATOR'],
    },
    { to: '/investments', icon: Wallet, label: t.investments, roles: ['ADMIN', 'INVESTOR'] },
    { to: '/my-vehicles', icon: FileCheck2, label: t.myVehicles, roles: ['ADMIN', 'OWNER'] },
    {
      to: '/operations',
      icon: Wrench,
      label: t.operations,
      roles: ['ADMIN', 'OWNER', 'OPERATOR'],
    },
    {
      to: '/transfers',
      icon: ArrowLeftRight,
      label: t.transfers,
      public: true,
      roles: ['ADMIN', 'OWNER', 'INVESTOR'],
    },
    {
      to: '/reports',
      icon: BarChart3,
      label: t.reports,
      roles: ['ADMIN', 'OWNER', 'INVESTOR', 'OPERATOR'],
    },
    { to: '/admin', icon: ShieldCheck, label: t.adminStudio, roles: ['ADMIN'] },
  ];

  const visibleNavItems = navItems.filter((item) =>
    user ? !item.roles || item.roles.includes(user.role) : Boolean(item.public)
  );

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-navy-950 border-r border-white/10 w-[264px] select-none">
      <Link
        to="/"
        onClick={() => setMobileOpen(false)}
        aria-label={lang === 'vi' ? 'CarFlow RWA — Về trang chủ' : 'CarFlow RWA — Back to Home'}
        className="px-6 py-5 border-b border-white/10 flex items-center gap-3 hover:bg-white/5 transition group"
      >
        <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 group-hover:border-teal-400/40 flex items-center justify-center shrink-0 transition">
          <Zap className="w-5 h-5 text-teal-400" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold text-lg tracking-tight text-slate-100">CarFlow</span>
            <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-teal-400/10 text-teal-300 border border-teal-400/30">
              RWA
            </span>
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="text-[10px] font-semibold tracking-wider text-slate-300 uppercase whitespace-nowrap">
              {t.brandSub}
            </span>
          </div>
        </div>
      </Link>

      <div className="flex-1 overflow-y-auto px-3.5 py-5">
        <p className="px-3 mb-2.5 text-[11px] font-bold tracking-widest text-slate-400 uppercase">
          {t.navSection}
        </p>
        <nav className="space-y-1">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                    isActive
                      ? 'bg-white/10 text-white ring-1 ring-white/15 border-l-2 border-teal-400 shadow-sm'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3 transition-transform duration-150 group-hover:translate-x-0.5">
                      <Icon className={`w-4 h-4 transition-colors duration-150 ${isActive ? 'text-teal-400' : 'text-slate-400 group-hover:text-teal-300'}`} />
                      <span>{item.label}</span>
                    </span>
                    {item.badge && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                          isActive
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-emerald-400/10 text-emerald-300 border border-emerald-400/20 group-hover:bg-emerald-50 group-hover:text-emerald-700 group-hover:border-emerald-200'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-white/10">
        <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center">
              <Wallet className="w-4 h-4 text-slate-300" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                {t.web3Status}
              </div>
              <div className="text-xs font-bold text-slate-200 truncate tabular-nums">
                {activeWallet
                  ? `${activeWallet.slice(0, 6)}...${activeWallet.slice(-4)}`
                  : t.notConnected}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleWalletAction}
            className="w-full py-2 px-3 rounded-xl bg-teal-700 hover:bg-teal-600 border border-teal-500/40 text-white text-xs font-bold tracking-wide cf-btn-press flex items-center justify-center gap-1.5"
          >
            <span>{activeWallet ? (lang === 'vi' ? 'Đổi Ví Web3' : 'Manage Wallet') : `+ ${t.connectWallet}`}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-100">
      <aside
        className={`hidden lg:block lg:sticky lg:top-0 lg:h-screen shrink-0 overflow-hidden transition-all duration-300 ${
          sidebarCollapsed ? 'w-0' : 'w-[264px]'
        }`}
      >
        {SidebarContent()}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50 cf-backdrop-in" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 flex cf-drawer-left">
            {SidebarContent()}
            <button
              type="button"
              aria-label={lang === 'vi' ? 'Đóng menu' : 'Close menu'}
              onClick={() => setMobileOpen(false)}
              className="m-3 w-9 h-9 rounded-lg bg-white text-slate-700 flex items-center justify-center shadow cf-btn-press"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-[72px] bg-white border-b border-slate-200 px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 sm:gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-2 sm:gap-2.5 flex-1 max-w-md xl:max-w-[300px] 2xl:max-w-[340px] min-w-0">
            <button
              type="button"
              aria-label={lang === 'vi' ? 'Thu/mở thanh điều hướng' : 'Toggle sidebar'}
              aria-expanded={isDesktop ? !sidebarCollapsed : mobileOpen}
              onClick={() => {
                if (!isDesktop) {
                  setMobileOpen(true);
                } else {
                  setSidebarCollapsed((v) => !v);
                }
              }}
              className="min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center shrink-0 cf-btn-press"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label={t.searchPlaceholder}
              onClick={() => {
                if (location.pathname !== '/marketplace') {
                  navigate('/marketplace?focus=1');
                } else {
                  document.getElementById('marketplace-search-input')?.focus();
                }
              }}
              className="sm:hidden min-w-[44px] min-h-[44px] p-2 rounded-xl bg-slate-50 border border-slate-200/90 text-slate-600 hover:bg-slate-100 flex items-center justify-center shrink-0"
            >
              <Search className="w-4 h-4" />
            </button>
            <div className="hidden sm:block relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                aria-label={t.searchPlaceholder}
                value={location.pathname === '/marketplace' ? searchParams.get('q') || '' : ''}
                onFocus={() => {
                  if (location.pathname !== '/marketplace') {
                    navigate('/marketplace');
                  }
                }}
                onChange={(e) => {
                  const val = e.target.value;
                  if (location.pathname === '/marketplace') {
                    const next = new URLSearchParams(searchParams);
                    if (val) next.set('q', val);
                    else next.delete('q');
                    next.delete('focus');
                    setSearchParams(next, { replace: true });
                  } else {
                    navigate(val ? `/marketplace?q=${encodeURIComponent(val)}` : '/marketplace');
                  }
                }}
                placeholder={t.searchPlaceholder}
                className="w-full pl-9 pr-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200/90 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:bg-white focus:border-teal-600"
              />
            </div>
          </div>

          <nav
            aria-label={lang === 'vi' ? 'Thông tin công ty và pháp lý' : 'Company and legal links'}
            className="hidden xl:flex items-center gap-1 2xl:gap-2 shrink-0"
          >
            {[
              { to: '/about', vi: 'Về chúng tôi', en: 'About Us' },
              { to: '/terms', vi: 'Điều khoản', en: 'Terms' },
              { to: '/privacy', vi: 'Bảo mật & Pháp lý', en: 'Privacy & Legal' },
              { to: '/contact', vi: 'Liên hệ', en: 'Contact' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap inline-flex items-center min-h-[36px] px-2.5 2xl:px-3 py-1.5 rounded-lg text-sm font-semibold transition-all duration-150 ${
                    isActive
                      ? 'bg-teal-50 text-teal-900'
                      : 'text-slate-700 hover:text-navy-900 hover:bg-slate-100'
                  }`
                }
              >
                {lang === 'vi' ? item.vi : item.en}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              data-testid="lang-toggle"
              onClick={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
              className="min-h-[44px] sm:min-h-[36px] whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cf-btn-press"
              title="Switch Language VI / EN"
            >
              <Globe className="w-3.5 h-3.5 text-brand-blue shrink-0" />
              <span className="hidden 2xl:inline">{lang === 'vi' ? 'Ngôn ngữ: ' : 'Lang: '}</span>
              <span>{lang.toUpperCase()}</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/account"
                  className="min-h-[44px] sm:min-h-[36px] flex items-center gap-2.5 pl-2.5 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 cf-btn-press"
                >
                  <div className="w-7 h-7 rounded-lg bg-teal-700 text-white font-bold text-xs flex items-center justify-center">
                    {user.fullName.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="hidden sm:block leading-tight">
                    <div className="text-xs font-bold text-slate-900 max-w-[115px] 2xl:max-w-[130px] truncate">
                      {user.fullName}
                    </div>
                    <div className="text-[10px] font-bold text-teal-700">
                      {user.role} · {user.kycStatus}
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  aria-label="Đăng xuất"
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  title="Đăng xuất"
                  className="min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-rose-600 hover:bg-rose-50 cf-btn-press flex items-center justify-center"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="min-h-[44px] sm:min-h-[36px] whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs sm:text-sm font-bold shadow-sm cf-btn-press"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>{lang === 'vi' ? 'Đăng nhập' : 'Sign In'}</span>
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <div key={location.pathname} className="cf-page-in">
            {children}
          </div>
        </main>

        <Footer variant="compact" />
      </div>
    </div>
  );
}
