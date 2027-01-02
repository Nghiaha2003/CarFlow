import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const COPY = {
  vi: {
    badge: 'Văn bản pháp lý',
    title: 'Điều khoản Sử dụng Dịch vụ',
    updated: 'Hiệu lực từ: 01/01/2026 · Ban hành bởi Công ty Cổ phần Công nghệ CarFlow RWA',
    intro:
      'Bằng việc đăng ký tài khoản, kết nối ví Web3 hoặc thực hiện giao dịch trên nền tảng CarFlow RWA, bạn xác nhận đã đọc, hiểu và đồng ý tuân thủ đầy đủ các điều khoản dưới đây.',
    sections: [
      {
        heading: '1. Bản chất pháp lý của Token Tài sản Thực (RWA)',
        body: 'Cổ phần số chuẩn ERC-3643 phát hành trên CarFlow RWA đại diện cho quyền lợi kinh tế phát sinh từ hoạt động khai thác phương tiện và quyền truy xuất hồ sơ minh bạch trên chuỗi khối. Token không tự động thay thế giấy chứng nhận đăng ký xe do cơ quan nhà nước cấp; mối liên hệ giữa token và phương tiện vật lý được ràng buộc thông qua hợp đồng quản lý tài sản, hồ sơ pháp lý IPFS và quy trình kiểm duyệt của đơn vị vận hành.',
      },
      {
        heading: '2. Điều kiện tài khoản & Tuân thủ KYC ONCHAINID (ERC-3643)',
        body: 'Người dùng phải cung cấp thông tin chính xác và bảo mật thông tin đăng nhập cũng như khóa riêng tư (private key) ví Web3 của mình. Theo cơ chế hợp đồng thông minh ERC-3643, chỉ các địa chỉ ví đã hoàn tất xác thực danh tính (KYC/AML) và được ghi nhận trên OnchainIdentityRegistry mới được phép mua sơ cấp hoặc nhận chuyển nhượng cổ phần thứ cấp.',
      },
      {
        heading: '3. Trách nhiệm của Chủ tài sản & Người vận hành',
        body: 'Chủ tài sản (OWNER) chịu trách nhiệm toàn bộ về tính hợp pháp của xe, giấy đăng ký, đăng kiểm và bảo hiểm tải lên IPFS. Người vận hành (OPERATOR) chỉ được ghi nhận quãng đường, doanh thu, chi phí và báo cáo sự cố cho các phương tiện được phân công chính thức, đồng thời cam kết trung thực với số liệu vận hành thực tế.',
      },
      {
        heading: '4. Giao dịch cổ phần, Cổ tức ERC-4626 & Đơn vị tiền tệ',
        body: 'Mọi mức định giá phương tiện, đơn giá cổ phần và giá trị giao dịch được hiển thị thống nhất bằng Đồng Việt Nam (VNĐ, tỷ giá quy đổi tham chiếu 1 USD = 25.000 VNĐ). Lợi nhuận ròng phát sinh từ vận hành thực tế sau khi khấu trừ chi phí được nạp vào hợp đồng DividendVault (ERC-4626) và phân bổ tự động theo tỷ lệ sở hữu cổ phần tại thời điểm ghi nhận.',
      },
      {
        heading: '5. Biện pháp kiểm soát rủi ro & Tạm khóa tài khoản',
        body: 'Công ty Cổ phần Công nghệ CarFlow RWA có quyền tạm khóa tài khoản, từ chối phê duyệt hồ sơ xe không hợp lệ hoặc thu hồi trạng thái xác thực KYC / đóng băng địa chỉ ví trên hợp đồng thông minh khi phát hiện dấu hiệu gian lận, rửa tiền hoặc yêu cầu từ cơ quan chức năng có thẩm quyền.',
      },
    ],
    riskTitle: 'Lưu ý về rủi ro đầu tư tài sản thực',
    riskText:
      'Tỷ suất lợi nhuận ước tính (APR) được tính dựa trên hiệu suất khai thác lịch sử và không phải cam kết lợi nhuận cố định. Doanh thu thực tế phụ thuộc vào tỷ lệ lấp đầy chuyến, chi phí nhiên liệu/sạc, bảo dưỡng định kỳ và biến động thị trường vận tải.',
    relatedLabel: 'Xem thêm:',
    privacyLink: 'Chính sách bảo mật & Khung pháp lý Việt Nam',
    contactLink: 'Liên hệ hỗ trợ',
  },
  en: {
    badge: 'Legal Document',
    title: 'Terms of Service',
    updated: 'Effective: January 1, 2026 · Issued by CarFlow RWA Technology JSC',
    intro:
      'By registering an account, linking a Web3 wallet, or executing any transaction on the CarFlow RWA platform, you confirm that you have read, understood, and agreed to the following terms.',
    sections: [
      {
        heading: '1. Legal Nature of Real-World Asset (RWA) Tokens',
        body: 'ERC-3643 share tokens issued on CarFlow RWA represent economic rights derived from commercial vehicle operations and transparent on-chain audit access. Tokens do not automatically replace government-issued vehicle registration certificates; legal linkage between tokens and physical vehicles is governed by asset management agreements, IPFS legal dossiers, and platform verification.',
      },
      {
        heading: '2. Account Eligibility & ONCHAINID KYC Compliance (ERC-3643)',
        body: 'Users must provide accurate information and safeguard both account credentials and Web3 wallet private keys. Under the ERC-3643 smart contract protocol, only wallet addresses verified through KYC/AML and registered on OnchainIdentityRegistry may purchase primary shares or receive secondary P2P transfers.',
      },
      {
        heading: '3. Asset Owner & Fleet Operator Obligations',
        body: 'Asset Owners (OWNER) are solely responsible for the legal validity of vehicle ownership, registration, inspection, and insurance documents uploaded to IPFS. Fleet Operators (OPERATOR) may only log mileage, revenue, costs, and maintenance incidents for officially assigned vehicles and must submit accurate operating records.',
      },
      {
        heading: '4. Share Trading, ERC-4626 Dividends & Currency Unit',
        body: 'All vehicle valuations, share unit prices, and transaction amounts are presented consistently in Vietnamese Dong (VNĐ, reference rate 1 USD = 25,000 VNĐ). Net operating revenue after expenses is deposited into ERC-4626 DividendVault contracts and distributed proportionally to active shareholdings.',
      },
      {
        heading: '5. Compliance Enforcement & Account Suspension',
        body: 'CarFlow RWA Technology JSC reserves the right to lock accounts, reject non-compliant vehicle filings, or revoke on-chain KYC verification / freeze wallets upon detecting fraud, AML violations, or binding directives from competent authorities.',
      },
    ],
    riskTitle: 'Real-World Asset Risk Disclosure',
    riskText:
      'Target APR figures reflect historical fleet utilization estimates and are not guaranteed fixed returns. Actual payouts depend on fleet occupancy, charging/fuel expenses, scheduled maintenance, and transport market conditions.',
    relatedLabel: 'See also:',
    privacyLink: 'Privacy Policy & Legal Framework',
    contactLink: 'Contact Support',
  },
};

export default function TermsPage() {
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.vi;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-800 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full">
          <FileText className="w-3.5 h-3.5" aria-hidden="true" />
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

      <aside className="rounded-2xl bg-amber-50 border border-amber-200 p-5 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <h2 className="text-sm font-extrabold text-amber-900">{c.riskTitle}</h2>
          <p className="text-xs sm:text-sm text-amber-900/90 leading-relaxed">{c.riskText}</p>
        </div>
      </aside>

      <div className="pt-2 flex flex-wrap items-center gap-3 text-sm">
        <span className="text-slate-600 font-semibold">{c.relatedLabel}</span>
        <Link
          to="/privacy"
          className="text-teal-700 hover:text-teal-800 hover:underline underline-offset-4 font-bold transition-colors duration-150"
        >
          {c.privacyLink}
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
