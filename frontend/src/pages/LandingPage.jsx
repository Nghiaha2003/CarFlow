import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, ShieldCheck, Car, Wallet, Wrench, ArrowRight, Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import Footer from '../components/Footer';

const ROLES = [
  {
    icon: ShieldCheck,
    vi: 'Quản trị viên',
    en: 'Administrator',
    descVi: 'Duyệt hồ sơ, KYC và kích hoạt token hóa.',
    descEn: 'Approves assets, KYC and tokenization.',
  },
  {
    icon: Car,
    vi: 'Chủ tài sản',
    en: 'Asset Owner',
    descVi: 'Khai báo xe và quản lý chứng từ pháp lý.',
    descEn: 'Onboards vehicles and manages legal proofs.',
  },
  {
    icon: Wallet,
    vi: 'Nhà đầu tư',
    en: 'Investor',
    descVi: 'Đầu tư cổ phần RWA và theo dõi lợi tức.',
    descEn: 'Invests in tokenized shares and tracks yield.',
  },
  {
    icon: Wrench,
    vi: 'Người vận hành',
    en: 'Operator',
    descVi: 'Ghi nhận vận hành đội xe hằng ngày.',
    descEn: 'Logs daily fleet operations.',
  },
];

export default function LandingPage() {
  const { lang, setLang } = useLanguage();
  const vi = lang === 'vi';

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 flex flex-col">
      <header className="border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">
              <Zap className="w-5 h-5 text-teal-400" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight">CarFlow</span>
              <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-teal-400/10 text-teal-300 border border-teal-400/30">
                RWA
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              data-testid="lang-toggle"
              onClick={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
              className="min-h-[44px] sm:min-h-[36px] whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 transition"
            >
              <Globe className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              <span className="hidden sm:inline">{vi ? 'Ngôn ngữ: ' : 'Lang: '}</span>
              <span>{lang.toUpperCase()}</span>
            </button>
            <Link
              to="/login"
              className="min-h-[44px] sm:min-h-[36px] whitespace-nowrap inline-flex items-center px-4 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 text-navy-950 text-xs sm:text-sm font-bold transition"
            >
              {vi ? 'Đăng nhập / Đăng ký' : 'Sign in / Register'}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-6 py-20 text-center">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-teal-300 bg-teal-400/10 border border-teal-400/20 px-3 py-1 rounded-full">
            {vi ? 'Nền tảng Token hóa Tài sản Thực (RWA)' : 'Real-World Asset Tokenization'}
          </span>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight mt-6 leading-tight">
            {vi ? 'Sở hữu một phần xe ô tô' : 'Own a fraction of real vehicles'}
            <br />
            <span className="text-teal-400">{vi ? 'qua công nghệ Blockchain' : 'through Blockchain'}</span>
          </h1>
          <p className="text-slate-400 text-base sm:text-lg mt-5 max-w-2xl mx-auto">
            {vi
              ? 'CarFlow số hóa xe kinh doanh vận tải thành tài sản đầu tư minh bạch: đăng ký, kiểm duyệt, gọi vốn cộng đồng và chia lợi tức từ dòng tiền khai thác thực tế.'
              : 'CarFlow digitizes commercial vehicles into transparent investable assets — onboarding, verification, community funding, and yield from real operating cash flow.'}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-400 hover:bg-teal-300 text-navy-950 text-sm font-extrabold transition"
            >
              {vi ? 'Bắt đầu ngay' : 'Get Started'}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-bold text-slate-200 transition"
            >
              {vi ? 'Khám phá Sàn giao dịch' : 'Explore Marketplace'}
            </Link>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-6 pb-20">
          <h2 className="text-center text-sm font-bold uppercase tracking-widest text-slate-300 mb-8">
            {vi ? 'Bốn nhóm người dùng trong hệ sinh thái' : 'Four stakeholders in the ecosystem'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ROLES.map((role) => {
              const Icon = role.icon;
              return (
                <div key={role.en} className="rounded-2xl bg-white/5 border border-white/10 p-6">
                  <div className="w-11 h-11 rounded-xl bg-teal-400/10 border border-teal-400/20 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-teal-400" />
                  </div>
                  <h3 className="font-extrabold text-slate-100">{vi ? role.vi : role.en}</h3>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    {vi ? role.descVi : role.descEn}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer variant="full" />
    </div>
  );
}
