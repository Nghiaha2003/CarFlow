import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const COPY = {
  vi: {
    badge: 'Bảo mật & Pháp lý',
    title: 'Chính sách Bảo mật & Khung Tuân thủ Pháp lý',
    updated: 'Cập nhật: 01/01/2026 · Công ty Cổ phần Công nghệ CarFlow RWA',
    intro:
      'CarFlow RWA thiết kế kiến trúc tách biệt dữ liệu Off-chain và On-chain nhằm bảo vệ tuyệt đối quyền riêng tư của nhà đầu tư, chủ xe và tài xế trong khi vẫn giữ trọn tính minh bạch của tài sản mã hóa.',
    sections: [
      {
        heading: '1. Khung pháp lý tham chiếu tại Việt Nam',
        body: 'Mô hình vận hành của CarFlow RWA bám sát định hướng của Luật Công nghiệp công nghệ số số 71/2025/QH15 (quy định về tài sản số xác thực bằng công nghệ số trên môi trường điện tử) và Nghị quyết số 05/2025/NQ-CP của Chính phủ về triển khai thí điểm thị trường tài sản mã hóa dựa trên tài sản thực tại Việt Nam (hiệu lực từ 09/09/2025).',
      },
      {
        heading: '2. Phân tách dữ liệu Off-chain và On-chain',
        body: 'Thông tin định danh cá nhân (họ tên, email, số điện thoại, số CCCD/CMND), mật khẩu băm bằng bcrypt và bản gốc giấy tờ pháp lý xe được lưu trữ trên máy chủ Off-chain và kiểm soát truy cập theo vai trò (RBAC). Trên chuỗi khối EVM chỉ lưu mã băm mật mã (claimHash, SHA-256), địa chỉ ví, mã IPFS CIDv1 và tổng cung cổ phần — tuyệt đối không ghi dữ liệu cá nhân dạng văn bản rõ lên Blockchain.',
      },
      {
        heading: '3. Bảo vệ quyền riêng tư trên giao diện công khai',
        body: 'Trên Sàn giao dịch xe, Trung tâm Điều hành và Sổ cái giao dịch công khai, người dùng không có quyền quản trị chỉ thấy địa chỉ ví rút gọn (ví dụ 0x3C44...93BC), mã giao dịch tx_hash và số khung VIN đã che một phần. Danh sách hồ sơ chờ KYC, nhật ký kiểm toán hệ thống (audit_logs) và tệp giấy tờ nội bộ chỉ mở cho đúng chủ sở hữu hoặc Quản trị viên hệ thống.',
      },
      {
        heading: '4. Quyền của chủ thể dữ liệu',
        body: 'Người dùng có quyền xem, chỉnh sửa hồ sơ cá nhân, đổi mật khẩu, quản lý địa chỉ ví Web3 trực tiếp tại mục Tài khoản & KYC, hoặc gửi yêu cầu tra soát, thu hồi chứng nhận KYC về bộ phận Bảo vệ dữ liệu qua email privacy@carflow.vn.',
      },
    ],
    badgeBoxTitle: 'Cam kết kỹ thuật bảo mật',
    badgeBoxText:
      'Xác thực phiên bằng JWT ký mật mã, kiểm soát quyền truy cập RBAC ở cả tầng giao diện lẫn API máy chủ, giao dịch cổ phần nguyên tử chống ghi đè đồng thời và đối chiếu toàn vẹn On-chain / Off-chain định kỳ.',
    relatedLabel: 'Xem thêm:',
    termsLink: 'Điều khoản sử dụng dịch vụ',
    contactLink: 'Liên hệ bộ phận bảo mật',
  },
  en: {
    badge: 'Privacy & Compliance',
    title: 'Privacy Policy & Regulatory Framework',
    updated: 'Last updated: January 1, 2026 · CarFlow RWA Technology JSC',
    intro:
      'CarFlow RWA separates Off-chain business data from On-chain proofs to protect personal privacy for investors, fleet owners, and operators while preserving full verifiability of tokenized assets.',
    sections: [
      {
        heading: '1. Vietnam Regulatory Reference Framework',
        body: 'CarFlow RWA aligns with Vietnam Law on Digital Technology Industry No. 71/2025/QH15 (defining digital assets verified electronically) and Government Resolution No. 05/2025/NQ-CP establishing the 5-year regulatory sandbox for real-world asset-backed crypto assets (effective September 9, 2025).',
      },
      {
        heading: '2. Strict Off-Chain vs. On-Chain Data Separation',
        body: 'Personally identifiable information (full name, email, phone number, government ID), bcrypt-hashed passwords, and raw vehicle legal documents are stored Off-chain behind Role-Based Access Control (RBAC). Only cryptographic hashes (claimHash, SHA-256), wallet addresses, IPFS CIDv1 pointers, and token supply figures are written On-chain — never plaintext PII.',
      },
      {
        heading: '3. Public Ledger Anonymization',
        body: 'Across the Vehicle Marketplace, Command Center, and public Transaction Ledger, non-admin viewers only see shortened wallet addresses (e.g. 0x3C44...93BC), transaction hashes, and masked VINs. KYC queues, system audit trails, and raw legal document URLs are restricted strictly to authorized Administrators or the respective Asset Owner.',
      },
      {
        heading: '4. Data Subject Rights',
        body: 'Users may inspect and update profile details, rotate passwords, and manage linked Web3 wallets in Account & KYC, or contact our Data Protection Office at privacy@carflow.vn to request audit logs or KYC revocation.',
      },
    ],
    badgeBoxTitle: 'Security Engineering Commitments',
    badgeBoxText:
      'Cryptographically signed JWT sessions, server-side RBAC enforcement across all endpoints, atomic share reservation preventing double-spends, and live On-chain vs. Off-chain consistency verification.',
    relatedLabel: 'See also:',
    termsLink: 'Terms of Service',
    contactLink: 'Contact Security Team',
  },
};

export default function PrivacyPage() {
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.vi;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-800 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{c.badge}</span>
        </span>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
          {c.title}
        </h1>
        <p className="text-xs font-semibold text-slate-500">{c.updated}</p>
        <p className="text-sm text-slate-600 leading-relaxed pt-1">{c.intro}</p>
      </header>

      <div className="space-y-4">
        {c.sections.map((sec) => (
          <section
            key={sec.heading}
            className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-sm cf-card-subtle space-y-2.5"
          >
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">{sec.heading}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{sec.body}</p>
          </section>
        ))}
      </div>

      <aside className="rounded-2xl bg-teal-50 border border-teal-200 p-5 flex items-start gap-3">
        <Lock className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <h2 className="text-sm font-extrabold text-teal-900">{c.badgeBoxTitle}</h2>
          <p className="text-xs sm:text-sm text-teal-900/90 leading-relaxed">{c.badgeBoxText}</p>
        </div>
      </aside>

      <div className="pt-2 flex flex-wrap items-center gap-3 text-sm">
        <span className="text-slate-600 font-semibold">{c.relatedLabel}</span>
        <Link
          to="/terms"
          className="text-teal-700 hover:text-teal-800 hover:underline underline-offset-4 font-bold transition-colors duration-150"
        >
          {c.termsLink}
        </Link>
        <span className="text-slate-400">·</span>
        <Link
          to="/contact"
          className="text-teal-700 hover:text-teal-800 hover:underline underline-offset-4 font-bold transition-colors duration-150"
        >
          {c.contactLink}
        </Link>
      </div>
    </div>
  );
}
