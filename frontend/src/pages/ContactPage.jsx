import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, HelpCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import PublicPageShell from '../components/PublicPageShell';

const COPY = {
  vi: {
    badge: 'Liên hệ & Hỗ trợ',
    title: 'Kết nối với Công ty Cổ phần Công nghệ CarFlow RWA',
    subtitle:
      'Đội ngũ hỗ trợ nhà đầu tư, chủ đội xe và đối tác kỹ thuật luôn sẵn sàng giải đáp mọi thắc mắc về quy trình token hóa ERC-3643, KYC và vận hành đội xe.',
    infoTitle: 'Thông tin trụ sở & Kênh liên hệ',
    addressLabel: 'Trụ sở chính',
    addressValue: 'Tầng 12, Tòa nhà Bitexco Financial, Quận 1, TP. Hồ Chí Minh',
    hotlineLabel: 'Tổng đài hỗ trợ',
    hotlineValue: '1900 6868',
    emailLabel: 'Email liên hệ',
    emailValue: 'contact@carflow.vn · support@carflow.vn',
    hoursLabel: 'Giờ làm việc',
    hoursValue: 'Thứ 2 – Thứ 6: 08:00 – 18:00 (GMT+7)',
    formTitle: 'Gửi yêu cầu hỗ trợ nhanh',
    nameLabel: 'Họ và tên *',
    namePlaceholder: 'Nguyễn Văn A',
    emailInputLabel: 'Email phản hồi *',
    emailPlaceholder: 'ban@congty.vn',
    topicLabel: 'Chủ đề',
    topics: [
      'Đầu tư cổ phần & Cổ tức ERC-4626',
      'Khai báo & Token hóa đội xe (Chủ tài sản)',
      'Xác thực danh tính KYC & Ví Web3',
      'Hợp tác doanh nghiệp & Pháp lý',
    ],
    messageLabel: 'Nội dung chi tiết *',
    messagePlaceholder: 'Mô tả câu hỏi hoặc nhu cầu hỗ trợ của bạn...',
    submitBtn: 'Gửi yêu cầu hỗ trợ',
    successMsg:
      'Đã ghi nhận yêu cầu của bạn. Đội ngũ CarFlow RWA sẽ phản hồi qua email trong vòng 1 ngày làm việc.',
    faqTitle: 'Câu hỏi thường gặp (FAQ)',
    faqs: [
      {
        q: 'Cổ phần xe chuẩn ERC-3643 là gì và tại sao tôi cần xác thực KYC?',
        a: 'ERC-3643 (T-REX) là tiêu chuẩn token dành riêng cho tài sản thực có điều kiện tuân thủ pháp lý. Mọi địa chỉ ví nắm giữ hoặc nhận chuyển nhượng cổ phần xe đều phải được xác thực KYC/ONCHAINID để đảm bảo minh bạch và chống rửa tiền.',
      },
      {
        q: 'Tôi mua cổ phần từ bao nhiêu tiền và nhận cổ tức như thế nào?',
        a: 'Mỗi cổ phần có mệnh giá từ 250.000 VNĐ. Sau khi tài xế ghi nhận doanh thu và chi phí vận hành thực tế, lợi nhuận ròng được nạp vào hợp đồng DividendVault (ERC-4626) và bạn có thể theo dõi, rút cổ tức trực tiếp tại mục Danh mục & Cổ tức.',
      },
      {
        q: 'Hồ sơ pháp lý của xe được kiểm chứng bằng cách nào?',
        a: 'Giấy đăng ký xe, đăng kiểm, bảo hiểm và hóa đơn bảo dưỡng lớn được băm SHA-256 tạo mã định danh nội dung IPFS CIDv1 và lưu đối chiếu trên hợp đồng VehicleIdentityRegistry để chống chỉnh sửa.',
      },
      {
        q: 'Chủ đội xe muốn đưa phương tiện lên Sàn giao dịch cần làm gì?',
        a: 'Bạn đăng ký tài khoản vai trò Chủ tài sản (OWNER), khai báo thông số xe tại mục Hồ sơ Tài sản Xe và tải lên chứng từ pháp lý. Sau khi Quản trị viên thẩm định và phê duyệt, hợp đồng cổ phần sẽ được đúc và mở bán công khai trên Sàn giao dịch xe.',
      },
      {
        q: 'Đơn vị tiền tệ hiển thị trên nền tảng được quy đổi như thế nào?',
        a: 'Toàn bộ giá trị định giá xe, đơn giá cổ phần, giao dịch và báo cáo thống kê đều hiển thị đồng nhất bằng Đồng Việt Nam (VNĐ) theo tỷ giá quy đổi tham chiếu 1 USD = 25.000 VNĐ.',
      },
    ],
  },
  en: {
    badge: 'Contact & Support',
    title: 'Connect with CarFlow RWA Technology JSC',
    subtitle:
      'Our investor relations, fleet onboarding, and compliance support teams are ready to assist you with ERC-3643 tokenization, KYC verification, and fleet operations.',
    infoTitle: 'Headquarters & Support Channels',
    addressLabel: 'Headquarters',
    addressValue: '12F, Bitexco Financial Tower, District 1, Ho Chi Minh City, Vietnam',
    hotlineLabel: 'Support Hotline',
    hotlineValue: '1900 6868',
    emailLabel: 'Contact Email',
    emailValue: 'contact@carflow.vn · support@carflow.vn',
    hoursLabel: 'Business Hours',
    hoursValue: 'Mon – Fri: 08:00 – 18:00 (GMT+7)',
    formTitle: 'Send a Support Inquiry',
    nameLabel: 'Full Name *',
    namePlaceholder: 'Alex Nguyen',
    emailInputLabel: 'Reply Email *',
    emailPlaceholder: 'you@company.com',
    topicLabel: 'Topic',
    topics: [
      'Share Investment & ERC-4626 Dividends',
      'Vehicle Onboarding & Tokenization (Owner)',
      'KYC Verification & Web3 Wallet Linking',
      'Enterprise Partnership & Legal',
    ],
    messageLabel: 'Message *',
    messagePlaceholder: 'Describe your question or support request...',
    submitBtn: 'Submit Inquiry',
    successMsg:
      'Your inquiry has been recorded. Our CarFlow RWA team will reply via email within 1 business day.',
    faqTitle: 'Frequently Asked Questions (FAQ)',
    faqs: [
      {
        q: 'What are ERC-3643 vehicle shares and why is KYC mandatory?',
        a: 'ERC-3643 (T-REX) is the institutional standard for regulated real-world assets. Every wallet holding or receiving vehicle shares must pass ONCHAINID KYC verification to enforce legal and AML compliance.',
      },
      {
        q: 'What is the minimum share price and how are dividends paid?',
        a: 'Shares start at 250,000 VNĐ per unit. When operators log daily trip revenue and operating expenses, net profit flows into ERC-4626 DividendVault contracts and can be claimed directly from Investments & Vaults.',
      },
      {
        q: 'How are vehicle legal documents verified?',
        a: 'Registration, inspection, insurance, and major maintenance invoices are hashed with SHA-256 into IPFS CIDv1 identifiers and anchored on the VehicleIdentityRegistry smart contract.',
      },
      {
        q: 'How can a fleet owner list vehicles on the Marketplace?',
        a: 'Register an Asset Owner (OWNER) account, submit vehicle details and legal proofs under Vehicle Onboarding. Once reviewed and approved by an Administrator, share contracts are deployed and listed publicly.',
      },
      {
        q: 'How is the VNĐ display currency calculated?',
        a: 'All vehicle valuations, share prices, transactions, and CSV reports are displayed consistently in Vietnamese Dong (VNĐ) at a reference rate of 1 USD = 25,000 VNĐ.',
      },
    ],
  },
};

export default function ContactPage() {
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.vi;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(0);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
    setMessage('');
  };

  return (
    <PublicPageShell>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-14">
        <header className="max-w-3xl space-y-3">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-teal-300 bg-teal-400/10 border border-teal-400/20 px-3 py-1 rounded-full">
            {c.badge}
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-100">
            {c.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{c.subtitle}</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Info Cards */}
          <section className="lg:col-span-5 rounded-3xl bg-white/5 border border-white/10 p-6 sm:p-7 space-y-5">
            <h2 className="text-lg font-extrabold text-slate-100">{c.infoTitle}</h2>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {c.addressLabel}
                  </div>
                  <div className="text-slate-200 mt-0.5">{c.addressValue}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {c.hotlineLabel}
                  </div>
                  <a href="tel:19006868" className="text-teal-300 font-bold hover:underline tabular-nums">
                    {c.hotlineValue}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {c.emailLabel}
                  </div>
                  <div className="text-slate-200 mt-0.5">{c.emailValue}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {c.hoursLabel}
                  </div>
                  <div className="text-slate-200 mt-0.5">{c.hoursValue}</div>
                </div>
              </div>
            </div>
          </section>

          {/* Inquiry Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-3xl bg-white/5 border border-white/10 p-6 sm:p-7 space-y-4"
          >
            <h2 className="text-lg font-extrabold text-slate-100">{c.formTitle}</h2>

            {submitted && (
              <div
                role="status"
                className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs sm:text-sm font-semibold flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{c.successMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-bold text-slate-300 mb-1.5"
                >
                  {c.nameLabel}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setSubmitted(false);
                  }}
                  placeholder={c.namePlaceholder}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-navy-900 border border-white/15 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-400"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-bold text-slate-300 mb-1.5"
                >
                  {c.emailInputLabel}
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSubmitted(false);
                  }}
                  placeholder={c.emailPlaceholder}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-navy-900 border border-white/15 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-400"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-topic"
                className="block text-xs font-bold text-slate-300 mb-1.5"
              >
                {c.topicLabel}
              </label>
              <select
                id="contact-topic"
                value={topic}
                onChange={(e) => setTopic(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-navy-900 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-teal-400"
              >
                {c.topics.map((t, idx) => (
                  <option key={t} value={idx}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-bold text-slate-300 mb-1.5"
              >
                {c.messageLabel}
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setSubmitted(false);
                }}
                placeholder={c.messagePlaceholder}
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-900 border border-white/15 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-400"
              />
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-teal-400 hover:bg-teal-300 text-navy-950 text-xs sm:text-sm font-extrabold uppercase tracking-wider transition"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>{c.submitBtn}</span>
            </button>
          </form>
        </div>

        {/* Native accessible FAQ accordion */}
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-100 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-teal-400" aria-hidden="true" />
            <span>{c.faqTitle}</span>
          </h2>
          <div className="space-y-3">
            {c.faqs.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl bg-white/5 border border-white/10 p-5"
              >
                <summary className="cursor-pointer list-none font-bold text-sm sm:text-base text-slate-100 flex items-center justify-between gap-3">
                  <span>{item.q}</span>
                  <span className="text-teal-400 text-lg font-bold group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mt-3 pt-3 border-t border-white/10">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </PublicPageShell>
  );
}
