import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, MapPin, Mail, Phone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const COPY = {
  vi: {
    companyName: 'Công ty Cổ phần Công nghệ CarFlow RWA',
    brandTagline:
      'Nền tảng số hóa và token hóa tài sản phương tiện vận tải thực tế (RWA) theo chuẩn tuân thủ ERC-3643 và quỹ phân phối lợi tức ERC-4626.',
    address: 'Tầng 12, Tòa nhà Bitexco Financial, Quận 1, TP. Hồ Chí Minh',
    hotline: '1900 6868',
    email: 'contact@carflow.vn',
    colPlatform: 'Nền tảng',
    colCompany: 'Công ty',
    colLegal: 'Pháp lý & Tuân thủ',
    marketplace: 'Sàn giao dịch xe',
    commandCenter: 'Trung tâm Điều hành',
    transfers: 'Lịch sử giao dịch',
    about: 'Về chúng tôi',
    contact: 'Liên hệ & Hỗ trợ',
    signIn: 'Đăng nhập hệ thống',
    terms: 'Điều khoản sử dụng',
    privacy: 'Chính sách bảo mật & Pháp lý',
    copyright: '© 2026 Công ty Cổ phần Công nghệ CarFlow RWA. Bảo lưu mọi quyền.',
    compactLinks: {
      about: 'Về chúng tôi',
      terms: 'Điều khoản',
      privacy: 'Bảo mật & Pháp lý',
      contact: 'Liên hệ',
    },
  },
  en: {
    companyName: 'CarFlow RWA Technology JSC',
    brandTagline:
      'Real-world commercial vehicle tokenization platform built on ERC-3643 compliant share tokens, ERC-4626 dividend vaults, and IPFS legal registries.',
    address: '12F, Bitexco Financial Tower, District 1, Ho Chi Minh City, Vietnam',
    hotline: '1900 6868',
    email: 'contact@carflow.vn',
    colPlatform: 'Platform',
    colCompany: 'Company',
    colLegal: 'Legal & Compliance',
    marketplace: 'Vehicle Marketplace',
    commandCenter: 'Command Center',
    transfers: 'Transaction Ledger',
    about: 'About Us',
    contact: 'Contact & FAQ',
    signIn: 'Sign In',
    terms: 'Terms of Service',
    privacy: 'Privacy & Legal Framework',
    copyright: '© 2026 CarFlow RWA Technology JSC. All rights reserved.',
    compactLinks: {
      about: 'About Us',
      terms: 'Terms',
      privacy: 'Privacy & Legal',
      contact: 'Contact',
    },
  },
};

export default function Footer({ variant = 'full' }) {
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.vi;

  if (variant === 'compact') {
    return (
      <footer className="bg-white border-t border-slate-200 px-4 sm:px-6 lg:px-8 py-4 mt-auto">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-slate-600">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-6 h-6 rounded-lg bg-navy-950 flex items-center justify-center shrink-0">
              <Zap className="w-3.5 h-3.5 text-teal-400" aria-hidden="true" />
            </span>
            <span className="font-bold text-slate-800 truncate">{c.companyName}</span>
            <span className="hidden md:inline text-slate-600">· © 2026</span>
          </div>

          <nav
            aria-label={lang === 'vi' ? 'Liên kết chân trang' : 'Footer links'}
            className="flex flex-wrap items-center gap-x-6 sm:gap-x-8 gap-y-2"
          >
            <Link
              to="/about"
              className="inline-flex items-center min-h-[44px] sm:min-h-[36px] font-semibold text-slate-700 hover:text-navy-900 hover:underline underline-offset-4 transition-colors duration-150"
            >
              {c.compactLinks.about}
            </Link>
            <Link
              to="/terms"
              className="inline-flex items-center min-h-[44px] sm:min-h-[36px] font-semibold text-slate-700 hover:text-navy-900 hover:underline underline-offset-4 transition-colors duration-150"
            >
              {c.compactLinks.terms}
            </Link>
            <Link
              to="/privacy"
              className="inline-flex items-center min-h-[44px] sm:min-h-[36px] font-semibold text-slate-700 hover:text-navy-900 hover:underline underline-offset-4 transition-colors duration-150"
            >
              {c.compactLinks.privacy}
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center min-h-[44px] sm:min-h-[36px] font-semibold text-slate-700 hover:text-navy-900 hover:underline underline-offset-4 transition-colors duration-150"
            >
              {c.compactLinks.contact}
            </Link>
          </nav>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-white text-slate-600 border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Column 1: Logo & Company Info */}
          <div className="sm:col-span-2 lg:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 min-h-[44px] sm:min-h-[36px] group">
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

            <div>
              <p className="text-base font-bold text-slate-900">{c.companyName}</p>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed max-w-md">
                {c.brandTagline}
              </p>
            </div>

            <div className="space-y-2.5 text-sm text-slate-700">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{c.address}</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                <a
                  href={`mailto:${c.email}`}
                  className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[30px] hover:text-teal-800 transition-colors duration-150"
                >
                  <Mail className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
                  <span>{c.email}</span>
                </a>
                <a
                  href="tel:19006868"
                  className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[30px] hover:text-teal-800 transition-colors duration-150 tabular-nums"
                >
                  <Phone className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
                  <span>{c.hotline}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Platform (Public links only) */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 mb-4">
              {c.colPlatform}
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/marketplace"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-slate-600 hover:text-navy-900 hover:underline underline-offset-4 transition-colors duration-150"
                >
                  {c.marketplace}
                </Link>
              </li>
              <li>
                <Link
                  to="/command-center"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-slate-600 hover:text-navy-900 hover:underline underline-offset-4 transition-colors duration-150"
                >
                  {c.commandCenter}
                </Link>
              </li>
              <li>
                <Link
                  to="/transfers"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-slate-600 hover:text-navy-900 hover:underline underline-offset-4 transition-colors duration-150"
                >
                  {c.transfers}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 mb-4">
              {c.colCompany}
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/about"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-slate-600 hover:text-navy-900 hover:underline underline-offset-4 transition-colors duration-150"
                >
                  {c.about}
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-slate-600 hover:text-navy-900 hover:underline underline-offset-4 transition-colors duration-150"
                >
                  {c.contact}
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-slate-600 hover:text-navy-900 hover:underline underline-offset-4 transition-colors duration-150"
                >
                  {c.signIn}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 mb-4">
              {c.colLegal}
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/terms"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-slate-600 hover:text-navy-900 hover:underline underline-offset-4 transition-colors duration-150"
                >
                  {c.terms}
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-slate-600 hover:text-navy-900 hover:underline underline-offset-4 transition-colors duration-150"
                >
                  {c.privacy}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 text-xs sm:text-sm text-slate-500">
          <p>{c.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
