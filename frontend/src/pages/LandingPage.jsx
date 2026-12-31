import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileCheck2,
  ShieldCheck,
  Wallet,
  TrendingUp,
  Car,
  CheckCircle2,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import PublicPageShell from '../components/PublicPageShell';

const JOURNEY_STEPS = [
  {
    step: '01',
    icon: FileCheck2,
    vi: {
      title: 'Khám phá & Kiểm chứng',
      desc: 'Xem định giá, tỷ suất lợi tức dự kiến và đối chiếu trực tiếp hồ sơ pháp lý IPFS của từng xe.',
    },
    en: {
      title: 'Discover & Verify',
      desc: 'Review valuation, projected yield, and independently verify IPFS legal documents for each vehicle.',
    },
  },
  {
    step: '02',
    icon: ShieldCheck,
    vi: {
      title: 'Xác thực & Kết nối ví',
      desc: 'Hoàn tất KYC nhanh và liên kết ví Web3 để mọi giao dịch cổ phần luôn an toàn, đúng chuẩn.',
    },
    en: {
      title: 'Verify KYC & Connect Wallet',
      desc: 'Complete quick KYC verification and link your Web3 wallet for compliant, secure share transfers.',
    },
  },
  {
    step: '03',
    icon: Wallet,
    vi: {
      title: 'Góp vốn linh hoạt',
      desc: 'Sở hữu cổ phần xe thương mại chỉ từ 250.000 VNĐ/cổ phần, dễ dàng đa dạng hóa danh mục.',
    },
    en: {
      title: 'Invest Flexibly',
      desc: 'Own commercial vehicle shares starting from 250,000 VNĐ per share and diversify with ease.',
    },
  },
  {
    step: '04',
    icon: TrendingUp,
    vi: {
      title: 'Theo dõi & Rút cổ tức',
      desc: 'Theo dõi doanh thu vận hành thực tế theo từng kỳ và rút cổ tức tự động về ví cá nhân.',
    },
    en: {
      title: 'Track & Claim Dividends',
      desc: 'Monitor real operating cash flows per shift and withdraw dividends directly to your wallet.',
    },
  },
];

const AUDIENCE_PATHS = {
  vi: [
    {
      id: 'investor',
      eyebrow: 'DÀNH CHO NHÀ ĐẦU TƯ',
      icon: TrendingUp,
      title: 'Đầu tư vào đội xe thật, nhận lợi tức minh bạch',
      points: [
        'Sở hữu phân mảnh xe điện, xe hạng sang và xe vận tải lạnh bằng VNĐ.',
        'Đối chiếu giấy đăng ký, đăng kiểm IPFS và lịch sử giao dịch trực tiếp trên chuỗi khối.',
        'Theo dõi hiệu suất khai thác thực tế và rút cổ tức định kỳ trực tiếp về ví.',
      ],
      cta: 'Khám phá Sàn giao dịch xe',
      accent: 'primary',
    },
    {
      id: 'owner',
      eyebrow: 'DÀNH CHO CHỦ ĐỘI XE',
      icon: Car,
      title: 'Số hóa phương tiện, mở rộng nguồn vốn minh bạch',
      points: [
        'Khai báo thông số xe và lưu trữ kho chứng từ pháp lý bất biến trên IPFS.',
        'Quy trình thẩm định minh bạch, phản hồi chi tiết để nhanh chóng niêm yết gọi vốn.',
        'Quản lý doanh thu, chi phí vận hành và phân bổ cổ tức tự động trên một hệ thống.',
      ],
      cta: 'Khai báo phương tiện ngay',
      accent: 'secondary',
    },
  ],
  en: [
    {
      id: 'investor',
      eyebrow: 'FOR INVESTORS',
      icon: TrendingUp,
      title: 'Invest in real commercial fleets with transparent yield',
      points: [
        'Fractional ownership of EV, luxury executive, and cold-chain logistics vehicles in VNĐ.',
        'Verify vehicle titles, inspection records on IPFS, and immutable ledger history on-chain.',
        'Monitor live utilization performance and claim periodic dividends straight to your wallet.',
      ],
      cta: 'Explore Vehicle Marketplace',
      accent: 'primary',
    },
    {
      id: 'owner',
      eyebrow: 'FOR FLEET OWNERS',
      icon: Car,
      title: 'Digitize vehicles and unlock transparent fleet capital',
      points: [
        'Declare vehicle specs and store tamper-proof legal document dossiers on IPFS.',
        'Structured review workflow with clear feedback so valid fleets list faster.',
        'Track operating revenue, expenses, and automated dividend payouts in one platform.',
      ],
      cta: 'Register a Vehicle Now',
      accent: 'secondary',
    },
  ],
};

export default function LandingPage() {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const vi = lang === 'vi';
  const paths = AUDIENCE_PATHS[lang] || AUDIENCE_PATHS.vi;

  const appEntry = user ? (user.role === 'OPERATOR' ? '/operations' : '/command-center') : '/login';
  const ownerEntry = user && ['OWNER', 'ADMIN'].includes(user.role) ? '/my-vehicles' : '/login';

  return (
    <PublicPageShell>
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20 pb-14 text-center">
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-teal-300 bg-teal-400/10 border border-teal-400/20 px-3 py-1 rounded-full">
          {vi ? 'Nền tảng Token hóa Tài sản Thực (RWA)' : 'Real-World Asset Tokenization'}
        </span>
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight mt-6 leading-tight">
          {vi ? 'Sở hữu một phần xe ô tô' : 'Own a fraction of real vehicles'}
          <br />
          <span className="text-teal-400">{vi ? 'qua công nghệ Blockchain' : 'through Blockchain'}</span>
        </h1>
        <p className="text-slate-300 text-base sm:text-lg mt-5 max-w-2xl mx-auto">
          {vi
            ? 'CarFlow số hóa xe kinh doanh vận tải thành tài sản đầu tư minh bạch: đăng ký, kiểm duyệt, gọi vốn cộng đồng và chia lợi tức từ dòng tiền khai thác thực tế.'
            : 'CarFlow digitizes commercial vehicles into transparent investable assets — onboarding, verification, community funding, and yield from real operating cash flow.'}
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to={appEntry}
            className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-400 hover:bg-teal-300 text-navy-950 text-sm font-extrabold transition"
          >
            {vi ? 'Bắt đầu ngay' : 'Get Started'}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            to="/marketplace"
            className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-bold text-slate-100 transition"
          >
            {vi ? 'Khám phá Sàn giao dịch' : 'Explore Marketplace'}
          </Link>
        </div>
      </section>

      {/* L1: 4-Step User Experience Journey */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="text-center mb-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-teal-300">
            {vi ? 'Trải nghiệm đơn giản trong 4 bước' : 'How It Works in 4 Steps'}
          </h2>
          <p className="text-sm text-slate-300 mt-2 max-w-xl mx-auto">
            {vi
              ? 'Từ lúc xem hồ sơ một chiếc xe đến khi nhận lợi tức đầu tiên về ví.'
              : 'From verifying a vehicle dossier to claiming your first dividend payout.'}
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {JOURNEY_STEPS.map((item) => {
            const Icon = item.icon;
            const text = vi ? item.vi : item.en;
            return (
              <div
                key={item.step}
                className="rounded-2xl bg-white/5 border border-white/10 p-6 flex flex-col gap-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-teal-400/10 border border-teal-400/20 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-teal-400" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-white/10 text-teal-300">
                    {item.step}
                  </span>
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-100 text-base">{text.title}</h3>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{text.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* L4: Two Goal-Oriented Audience Cards */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <div className="text-center mb-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-teal-300">
            {vi ? 'Chọn hành trình phù hợp với bạn' : 'Choose Your Path'}
          </h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {paths.map((card) => {
            const Icon = card.icon;
            const isPrimary = card.accent === 'primary';
            return (
              <div
                key={card.id}
                className={`rounded-3xl border p-7 sm:p-8 flex flex-col justify-between gap-6 ${
                  isPrimary
                    ? 'bg-navy-900 border-teal-400/30 shadow-xl shadow-teal-950/30'
                    : 'bg-white/5 border-white/10'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                        isPrimary
                          ? 'bg-teal-400/15 border border-teal-400/30'
                          : 'bg-white/10 border border-white/15'
                      }`}
                    >
                      <Icon className="w-5 h-5 text-teal-400" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-teal-300">
                      {card.eyebrow}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-extrabold text-slate-100 leading-snug">
                    {card.title}
                  </h3>

                  <ul className="space-y-2.5 text-sm text-slate-300">
                    {card.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="w-4 h-4 text-teal-400 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <Link
                    to={isPrimary ? '/marketplace' : ownerEntry}
                    className={`min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-extrabold transition ${
                      isPrimary
                        ? 'bg-teal-400 hover:bg-teal-300 text-navy-950'
                        : 'bg-white/10 hover:bg-white/15 border border-white/15 text-white'
                    }`}
                  >
                    <span>{card.cta}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </PublicPageShell>
  );
}
