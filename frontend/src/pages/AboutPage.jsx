import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Layers, Database, Car, Wallet, Wrench, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const COPY = {
  vi: {
    badge: 'Về Công ty Cổ phần Công nghệ CarFlow RWA',
    title: 'Minh bạch hóa tài sản phương tiện thực bằng công nghệ Blockchain',
    subtitle:
      'CarFlow RWA xây dựng hạ tầng lai Web2/Web3 giúp chủ đội xe huy động vốn linh hoạt, nhà đầu tư tiếp cận cổ phần xe kinh doanh vận tải từ 250.000 VNĐ và kiểm chứng dòng tiền vận hành trực tiếp trên chuỗi khối.',
    missionTitle: 'Bài toán chúng tôi giải quyết',
    missionBody:
      'Các nền tảng quản lý đội xe truyền thống chỉ dừng ở lưu trữ tập trung nên khó kiểm chứng doanh thu, lịch sử bảo dưỡng và không thể chia nhỏ vốn đầu tư. CarFlow RWA kết hợp cơ sở dữ liệu nghiệp vụ hiệu năng cao với hợp đồng thông minh EVM để mọi cổ phần, chứng từ pháp lý và khoản chi trả cổ tức đều minh bạch, có thể đối chiếu bất biến.',
    archTitle: 'Kiến trúc công nghệ cốt lõi',
    pillars: [
      {
        icon: ShieldCheck,
        title: 'Chuẩn cổ phần tuân thủ ERC-3643 (T-REX)',
        desc: 'Tích hợp sổ cái định danh ONCHAINID ngay ở tầng hợp đồng thông minh, đảm bảo chỉ ví đã xác thực KYC/AML mới được sở hữu hoặc chuyển nhượng cổ phần xe.',
      },
      {
        icon: Layers,
        title: 'Quỹ phân phối lợi tức ERC-4626 (DividendVault)',
        desc: 'Lợi nhuận ròng sau chi phí sạc, cầu đường và bảo dưỡng từ ca vận hành thực tế được ghi nhận minh bạch và chia tự động theo tỷ lệ cổ phần nắm giữ.',
      },
      {
        icon: Database,
        title: 'Định danh xe & Hồ sơ pháp lý IPFS (SHA-256)',
        desc: 'Giấy đăng ký xe, đăng kiểm, bảo hiểm và hóa đơn bảo dưỡng lớn được băm SHA-256 sinh mã CIDv1 IPFS và neo bất biến lên VehicleIdentityRegistry.',
      },
    ],
    rolesTitle: 'Hệ sinh thái 4 nhóm tác nhân',
    roles: [
      {
        icon: ShieldCheck,
        name: 'Quản trị viên hệ thống',
        desc: 'Kiểm duyệt hồ sơ pháp lý xe, xác thực danh tính KYC ONCHAINID, phê duyệt phát hành token và giám sát kiểm toán toàn sàn.',
      },
      {
        icon: Car,
        name: 'Chủ tài sản (Chủ đội xe)',
        desc: 'Khai báo thông tin phương tiện, tải lên chứng từ pháp lý IPFS, gửi yêu cầu token hóa và theo dõi tiến độ huy động vốn.',
      },
      {
        icon: Wallet,
        name: 'Nhà đầu tư',
        desc: 'Kết nối ví Web3, kiểm tra cấu trúc tài chính và mã băm tài liệu, mua cổ phần ERC-3643, giao dịch thứ cấp và rút cổ tức định kỳ.',
      },
      {
        icon: Wrench,
        name: 'Người vận hành (Tài xế)',
        desc: 'Cập nhật quãng đường di chuyển, doanh thu cuốc xe, chi phí khai thác và báo cáo sự cố/bảo dưỡng cho các xe được phân công.',
      },
    ],
    ctaTitle: 'Sẵn sàng khám phá danh mục xe đang khai thác?',
    ctaPrimary: 'Xem Sàn giao dịch xe',
    ctaSecondary: 'Liên hệ đội ngũ CarFlow',
  },
  en: {
    badge: 'About CarFlow RWA Technology JSC',
    title: 'Bringing transparency to real-world vehicle assets via Blockchain',
    subtitle:
      'CarFlow RWA delivers a hybrid Web2/Web3 infrastructure enabling fleet owners to raise capital flexibly while investors access fractional commercial vehicle shares starting at 250,000 VNĐ with verifiable operating cash flow.',
    missionTitle: 'The Problem We Solve',
    missionBody:
      'Traditional fleet management systems store records in centralized silos, making operating revenue and maintenance history hard to audit and preventing fractional ownership. CarFlow RWA pairs a relational business backend with EVM smart contracts so shares, legal proofs, and dividend payouts remain auditable and immutable.',
    archTitle: 'Core Technology Architecture',
    pillars: [
      {
        icon: ShieldCheck,
        title: 'ERC-3643 (T-REX) Compliant Shares',
        desc: 'Enforces ONCHAINID identity checks directly inside the token smart contract so only KYC/AML-verified wallets can hold or transfer vehicle shares.',
      },
      {
        icon: Layers,
        title: 'ERC-4626 DividendVault Distribution',
        desc: 'Net operating profit after charging, tolls, and maintenance from daily shifts flows transparently into on-chain vaults distributed proportionally to holders.',
      },
      {
        icon: Database,
        title: 'Vehicle Registry & IPFS SHA-256 Proofs',
        desc: 'Registration papers, inspections, insurance, and major maintenance invoices are hashed with SHA-256 into IPFS CIDv1 identifiers anchored on VehicleIdentityRegistry.',
      },
    ],
    rolesTitle: 'Four-Stakeholder Ecosystem',
    roles: [
      {
        icon: ShieldCheck,
        name: 'System Administrator',
        desc: 'Reviews legal dossiers, verifies ONCHAINID KYC claims, approves smart contract minting, and oversees platform-wide audits.',
      },
      {
        icon: Car,
        name: 'Asset Owner (Fleet Owner)',
        desc: 'Registers commercial vehicles, uploads IPFS legal documents, submits tokenization requests, and monitors capital formation.',
      },
      {
        icon: Wallet,
        name: 'Investor',
        desc: 'Connects a Web3 wallet, audits vehicle metrics and IPFS hashes, purchases ERC-3643 shares, transfers P2P, and claims vault yield.',
      },
      {
        icon: Wrench,
        name: 'Fleet Operator',
        desc: 'Logs daily mileage, trip revenue, operating expenses, and maintenance incidents for assigned fleet vehicles.',
      },
    ],
    ctaTitle: 'Ready to explore active tokenized vehicles?',
    ctaPrimary: 'Browse Vehicle Marketplace',
    ctaSecondary: 'Contact CarFlow Team',
  },
};

export default function AboutPage() {
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.vi;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <section className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-4">
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-teal-800 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full">
          {c.badge}
        </span>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 leading-tight max-w-3xl">
          {c.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">{c.subtitle}</p>
      </section>

      <section className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-3">
        <h2 className="text-xl font-extrabold text-slate-900">{c.missionTitle}</h2>
        <p className="text-sm text-slate-600 leading-relaxed">{c.missionBody}</p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900">{c.archTitle}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {c.pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-sm cf-card-subtle space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-teal-700" aria-hidden="true" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900">{c.rolesTitle}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {c.roles.map((role) => {
            const Icon = role.icon;
            return (
              <div
                key={role.name}
                className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-sm cf-card-subtle space-y-2.5"
              >
                <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-teal-700" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">{role.name}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{role.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-3xl bg-navy-900 border border-navy-800 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-lg sm:text-xl font-extrabold text-white">{c.ctaTitle}</h2>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/marketplace"
            className="group min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-400 hover:bg-teal-300 text-navy-950 text-xs sm:text-sm font-extrabold cf-btn-press"
          >
            <span>{c.ctaPrimary}</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
          <Link
            to="/contact"
            className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs sm:text-sm font-bold cf-btn-press"
          >
            {c.ctaSecondary}
          </Link>
        </div>
      </section>
    </div>
  );
}
