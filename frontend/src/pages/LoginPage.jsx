import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Zap,
  Lock,
  User,
  Mail,
  Phone,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Globe,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@carflow.vn', roleDesc: 'Duyệt xe & KYC' },
  { label: 'Owner', email: 'owner@carflow.vn', roleDesc: 'Chủ đội xe' },
  { label: 'Investor', email: 'investor@carflow.vn', roleDesc: 'Nhà đầu tư RWA' },
  { label: 'Operator', email: 'operator@carflow.vn', roleDesc: 'Vận hành xe' },
];

export default function LoginPage() {
  const { login, register } = useAuth();
  const { lang, setLang } = useLanguage();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('admin@carflow.vn');
  const [password, setPassword] = useState('CarFlow@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [roleName, setRoleName] = useState('INVESTOR');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const vi = lang === 'vi';

  const validateForm = () => {
    const errs = {};
    if (!fullName.trim()) {
      errs.fullName = vi ? 'Vui lòng nhập họ và tên.' : 'Please enter your full name.';
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errs.email = vi ? 'Vui lòng nhập email.' : 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errs.email = vi ? 'Email không đúng định dạng.' : 'Invalid email address.';
    }
    if (!password) {
      errs.password = vi ? 'Vui lòng nhập mật khẩu.' : 'Password is required.';
    } else if (password.length < 6) {
      errs.password = vi ? 'Mật khẩu tối thiểu 6 ký tự.' : 'Password must be at least 6 characters.';
    }
    const phone = phoneNumber.trim();
    if (!phone) {
      errs.phone = vi ? 'Vui lòng nhập số điện thoại.' : 'Phone number is required.';
    } else if (!/^0\d{9}$/.test(phone)) {
      errs.phone = vi
        ? 'Số điện thoại gồm 10 chữ số và bắt đầu bằng 0.'
        : 'Phone must be 10 digits starting with 0.';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (mode === 'register') {
      const errs = validateForm();
      if (Object.keys(errs).length > 0) {
        setFieldErrors(errs);
        return;
      }
      setFieldErrors({});
    }

    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({
          full_name: fullName,
          email,
          password,
          phone_number: phoneNumber,
          role_name: roleName,
        });
      }
      navigate('/account');
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  const handleQuickDemo = async (demoEmail) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword('CarFlow@2026');
    setError(null);
    setBusy(true);
    try {
      await login(demoEmail, 'CarFlow@2026');
      navigate('/account');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setShowPassword(false);
    setError(null);
    setFieldErrors({});
    if (nextMode === 'register') {
      setEmail('');
      setPassword('');
      setFullName('');
      setPhoneNumber('');
    } else {
      setEmail('admin@carflow.vn');
      setPassword('CarFlow@2026');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col justify-between relative overflow-hidden px-4 py-6 sm:py-8">
      {/* Layer 1: Subtle dot-grid pattern & soft ambient washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          backgroundImage: 'radial-gradient(rgba(15, 118, 110, 0.14) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-[460px] h-[460px] rounded-full bg-teal-500/10 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 w-[480px] h-[480px] rounded-full bg-navy-900/[0.07] blur-[120px]"
      />

      {/* Layer 2: Flanking minimal geometric SVG motifs (zero text, desktop lg+) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 640"
        fill="none"
        className="pointer-events-none hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 w-[380px] xl:w-[420px] h-[640px]"
      >
        {/* Concentric hairline arcs */}
        <circle cx="-30" cy="320" r="175" stroke="#0F766E" strokeOpacity="0.16" strokeWidth="1" />
        <circle cx="-30" cy="320" r="245" stroke="#112240" strokeOpacity="0.11" strokeWidth="1" strokeDasharray="5 7" />
        <circle cx="-30" cy="320" r="315" stroke="#0F766E" strokeOpacity="0.12" strokeWidth="1" />
        <circle cx="-30" cy="320" r="385" stroke="#112240" strokeOpacity="0.06" strokeWidth="1" strokeDasharray="2 8" />

        {/* Subtle dashed constellation connectors */}
        <path
          d="M95 148 L195 215 L258 328 L175 452 L112 518"
          stroke="#0F766E"
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <line x1="195" y1="215" x2="310" y2="178" stroke="#112240" strokeOpacity="0.09" strokeWidth="1" strokeDasharray="3 6" />
        <line x1="258" y1="328" x2="338" y2="380" stroke="#0F766E" strokeOpacity="0.1" strokeWidth="1" strokeDasharray="3 6" />

        {/* Tinted hexagonal token outline */}
        <polygon
          points="195,163 240,189 240,241 195,267 150,241 150,189"
          fill="#0D9488"
          fillOpacity="0.05"
          stroke="#0F766E"
          strokeOpacity="0.22"
          strokeWidth="1.25"
        />
        <polygon
          points="195,183 223,199 223,231 195,247 167,231 167,199"
          stroke="#0F766E"
          strokeOpacity="0.16"
          strokeWidth="1"
        />

        {/* Softly tilted rounded square */}
        <rect
          x="135"
          y="412"
          width="80"
          height="80"
          rx="18"
          transform="rotate(-14 175 452)"
          fill="#112240"
          fillOpacity="0.035"
          stroke="#112240"
          strokeOpacity="0.16"
          strokeWidth="1.25"
        />
        <rect
          x="153"
          y="430"
          width="44"
          height="44"
          rx="10"
          transform="rotate(-14 175 452)"
          stroke="#0F766E"
          strokeOpacity="0.18"
          strokeWidth="1"
          strokeDasharray="3 4"
        />

        {/* Secondary small diamond & rings */}
        <polygon
          points="310,164 324,178 310,192 296,178"
          fill="#0D9488"
          fillOpacity="0.08"
          stroke="#0F766E"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <circle cx="258" cy="328" r="22" fill="#0D9488" fillOpacity="0.045" stroke="#0F766E" strokeOpacity="0.2" strokeWidth="1" />
        <circle cx="258" cy="328" r="6" fill="#0F766E" fillOpacity="0.26" />
        <circle cx="95" cy="148" r="5" fill="#112240" fillOpacity="0.16" />
        <circle cx="195" cy="215" r="4.5" fill="#0F766E" fillOpacity="0.28" />
        <circle cx="338" cy="380" r="4" fill="#112240" fillOpacity="0.14" />
        <circle cx="112" cy="518" r="5" fill="#0F766E" fillOpacity="0.2" />

        {/* Minimal "+" crosshairs */}
        <g stroke="#0F766E" strokeOpacity="0.28" strokeWidth="1.25" strokeLinecap="round">
          <path d="M278 102 V114 M272 108 H284" />
          <path d="M88 308 V318 M83 313 H93" />
          <path d="M292 496 V508 M286 502 H298" />
        </g>
        <g stroke="#112240" strokeOpacity="0.18" strokeWidth="1.25" strokeLinecap="round">
          <path d="M126 232 V242 M121 237 H131" />
          <path d="M352 252 V262 M347 257 H357" />
        </g>
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 420 640"
        fill="none"
        className="pointer-events-none hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 w-[380px] xl:w-[420px] h-[640px]"
      >
        {/* Mirrored concentric hairline arcs */}
        <circle cx="450" cy="320" r="175" stroke="#112240" strokeOpacity="0.14" strokeWidth="1" />
        <circle cx="450" cy="320" r="245" stroke="#0F766E" strokeOpacity="0.14" strokeWidth="1" strokeDasharray="5 7" />
        <circle cx="450" cy="320" r="315" stroke="#112240" strokeOpacity="0.1" strokeWidth="1" />
        <circle cx="450" cy="320" r="385" stroke="#0F766E" strokeOpacity="0.07" strokeWidth="1" strokeDasharray="2 8" />

        {/* Subtle dashed constellation connectors */}
        <path
          d="M322 132 L228 205 L162 318 L242 446 L310 512"
          stroke="#112240"
          strokeOpacity="0.12"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <line x1="228" y1="205" x2="108" y2="170" stroke="#0F766E" strokeOpacity="0.1" strokeWidth="1" strokeDasharray="3 6" />
        <line x1="162" y1="318" x2="88" y2="394" stroke="#112240" strokeOpacity="0.09" strokeWidth="1" strokeDasharray="3 6" />

        {/* Softly tilted rounded square */}
        <rect
          x="184"
          y="161"
          width="88"
          height="88"
          rx="20"
          transform="rotate(14 228 205)"
          fill="#112240"
          fillOpacity="0.035"
          stroke="#112240"
          strokeOpacity="0.17"
          strokeWidth="1.25"
        />
        <rect
          x="204"
          y="181"
          width="48"
          height="48"
          rx="11"
          transform="rotate(14 228 205)"
          stroke="#0F766E"
          strokeOpacity="0.2"
          strokeWidth="1"
          strokeDasharray="3 4"
        />

        {/* Tinted hexagonal ring bottom-right */}
        <polygon
          points="242,398 283,422 283,470 242,494 201,470 201,422"
          fill="#0D9488"
          fillOpacity="0.05"
          stroke="#0F766E"
          strokeOpacity="0.22"
          strokeWidth="1.25"
        />
        <circle cx="242" cy="446" r="18" stroke="#112240" strokeOpacity="0.15" strokeWidth="1" strokeDasharray="3 4" />

        {/* Secondary small rings & nodes */}
        <circle cx="162" cy="318" r="26" fill="#0D9488" fillOpacity="0.04" stroke="#0F766E" strokeOpacity="0.2" strokeWidth="1" />
        <circle cx="162" cy="318" r="6" fill="#0F766E" fillOpacity="0.26" />
        <polygon
          points="108,156 122,170 108,184 94,170"
          fill="#112240"
          fillOpacity="0.05"
          stroke="#112240"
          strokeOpacity="0.18"
          strokeWidth="1"
        />
        <circle cx="322" cy="132" r="5" fill="#0F766E" fillOpacity="0.22" />
        <circle cx="228" cy="205" r="4.5" fill="#112240" fillOpacity="0.2" />
        <circle cx="88" cy="394" r="4.5" fill="#0F766E" fillOpacity="0.18" />
        <circle cx="310" cy="512" r="5" fill="#112240" fillOpacity="0.16" />

        {/* Minimal "+" crosshairs */}
        <g stroke="#0F766E" strokeOpacity="0.28" strokeWidth="1.25" strokeLinecap="round">
          <path d="M148 96 V108 M142 102 H154" />
          <path d="M336 300 V310 M331 305 H341" />
          <path d="M132 502 V514 M126 508 H138" />
        </g>
        <g stroke="#112240" strokeOpacity="0.18" strokeWidth="1.25" strokeLinecap="round">
          <path d="M302 248 V258 M297 253 H307" />
          <path d="M68 258 V268 M63 263 H73" />
        </g>
      </svg>

      {/* Top utility bar */}
      <div className="relative z-10 max-w-6xl w-full mx-auto flex items-center justify-between gap-2">
        <Link
          to="/"
          className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold text-slate-700 hover:text-navy-900 hover:bg-white/80 cf-btn-press"
        >
          <span>← {vi ? 'Quay lại Trang chủ' : 'Back to Home'}</span>
        </Link>
        <button
          type="button"
          onClick={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
          className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 shadow-sm cf-btn-press"
        >
          <Globe className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
          <span>{vi ? 'Ngôn ngữ: VI' : 'Lang: EN'}</span>
        </button>
      </div>

      {/* Center Auth Card */}
      <div className="relative z-10 w-full max-w-[520px] mx-auto my-6 sm:my-8 cf-page-in">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2.5 mb-4">
            <div className="w-11 h-11 rounded-2xl bg-navy-950 border border-navy-800 shadow-sm flex items-center justify-center">
              <Zap className="w-5 h-5 text-teal-400" aria-hidden="true" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-extrabold tracking-tight text-slate-900">CarFlow</span>
              <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                RWA
              </span>
            </div>
          </div>

          <div key={mode} className="cf-tab-in">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              {mode === 'login'
                ? vi
                  ? 'Chào mừng trở lại.'
                  : 'Welcome back.'
                : vi
                ? 'Tạo tài khoản RWA.'
                : 'Create RWA Account.'}
            </h1>
            <p className="text-sm text-slate-600 mt-1.5">
              {mode === 'login'
                ? vi
                  ? 'Nhập thông tin xác thực để truy cập kho tài sản số của bạn.'
                  : 'Enter your credentials to access your vault.'
                : vi
                ? 'Đăng ký tham gia hệ sinh thái phương tiện mã hóa chuẩn ERC-3643.'
                : 'Register to access the compliant ERC-3643 vehicle ecosystem.'}
            </p>
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200/90 shadow-xl shadow-navy-900/5 overflow-hidden">
          <form key={mode} onSubmit={handleSubmit} noValidate className="p-6 sm:p-8 space-y-4 cf-tab-in">
            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {mode === 'register' && (
              <>
                <div>
                  <label
                    htmlFor="field-fullname"
                    className="block text-[11px] font-bold tracking-wider uppercase text-slate-700 mb-1.5"
                  >
                    {vi ? 'HỌ VÀ TÊN / TỔ CHỨC' : 'FULL NAME / ENTITY'}
                  </label>
                  <div className="relative">
                    <User
                      className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="field-fullname"
                      type="text"
                      autoComplete="name"
                      required
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                      placeholder="Nguyễn Văn A"
                      aria-invalid={!!fieldErrors.fullName}
                      aria-describedby={fieldErrors.fullName ? 'field-fullname-error' : undefined}
                      className={`w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border text-sm text-slate-900 placeholder:text-slate-500 transition-colors duration-150 focus:outline-none focus:bg-white focus:border-teal-600 ${
                        fieldErrors.fullName ? 'border-rose-500' : 'border-slate-300'
                      }`}
                    />
                  </div>
                  {fieldErrors.fullName && (
                    <p id="field-fullname-error" className="text-xs font-medium text-rose-700 mt-1.5">
                      {fieldErrors.fullName}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="field-role"
                      className="block text-[11px] font-bold tracking-wider uppercase text-slate-700 mb-1.5"
                    >
                      {vi ? 'VAI TRÒ THAM GIA' : 'ACCOUNT ROLE'}
                    </label>
                    <select
                      id="field-role"
                      value={roleName}
                      onChange={(e) => setRoleName(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-bold text-slate-900 transition-colors duration-150 focus:outline-none focus:bg-white focus:border-teal-600"
                    >
                      <option value="INVESTOR">{vi ? 'Nhà đầu tư (INVESTOR)' : 'Investor'}</option>
                      <option value="OWNER">{vi ? 'Chủ tài sản (OWNER)' : 'Asset Owner'}</option>
                      <option value="OPERATOR">{vi ? 'Người vận hành (OPERATOR)' : 'Fleet Operator'}</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="field-phone"
                      className="block text-[11px] font-bold tracking-wider uppercase text-slate-700 mb-1.5"
                    >
                      {vi ? 'SỐ ĐIỆN THOẠI' : 'PHONE NUMBER'}
                    </label>
                    <div className="relative">
                      <Phone
                        className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="field-phone"
                        type="tel"
                        autoComplete="tel"
                        required
                        maxLength={10}
                        inputMode="numeric"
                        value={phoneNumber}
                        onChange={(e) => {
                          setPhoneNumber(e.target.value.replace(/\D/g, ''));
                          setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        placeholder="0XXXXXXXXX"
                        aria-invalid={!!fieldErrors.phone}
                        aria-describedby={fieldErrors.phone ? 'field-phone-error' : undefined}
                        className={`w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border text-sm text-slate-900 placeholder:text-slate-500 transition-colors duration-150 focus:outline-none focus:bg-white focus:border-teal-600 ${
                          fieldErrors.phone ? 'border-rose-500' : 'border-slate-300'
                        }`}
                      />
                    </div>
                    {fieldErrors.phone && (
                      <p id="field-phone-error" className="text-xs font-medium text-rose-700 mt-1.5">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="field-email"
                className="block text-[11px] font-bold tracking-wider uppercase text-slate-700 mb-1.5"
              >
                EMAIL
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="field-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="investor@carflow.vn"
                  aria-invalid={!!fieldErrors.email}
                  aria-describedby={fieldErrors.email ? 'field-email-error' : undefined}
                  className={`w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border text-sm text-slate-900 placeholder:text-slate-500 transition-colors duration-150 focus:outline-none focus:bg-white focus:border-teal-600 ${
                    fieldErrors.email ? 'border-rose-500' : 'border-slate-300'
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p id="field-email-error" className="text-xs font-medium text-rose-700 mt-1.5">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="field-password"
                  className="block text-[11px] font-bold tracking-wider uppercase text-slate-700"
                >
                  {vi ? 'MẬT KHẨU' : 'PASSWORD'}
                </label>
                {mode === 'login' && (
                  <span className="text-xs font-semibold text-teal-700">
                    Demo: CarFlow@2026
                  </span>
                )}
              </div>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="field-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                  placeholder="••••••••"
                  aria-invalid={!!fieldErrors.password}
                  aria-describedby={fieldErrors.password ? 'field-password-error' : undefined}
                  className={`w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded-xl bg-slate-50 border text-sm text-slate-900 placeholder:text-slate-500 transition-colors duration-150 focus:outline-none focus:bg-white focus:border-teal-600 ${
                    fieldErrors.password ? 'border-rose-500' : 'border-slate-300'
                  }`}
                />
                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? vi
                        ? 'Ẩn mật khẩu'
                        : 'Hide password'
                      : vi
                      ? 'Hiện mật khẩu'
                      : 'Show password'
                  }
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 transition-colors duration-150"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p id="field-password-error" className="text-xs font-medium text-rose-700 mt-1.5">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={busy}
              className="group w-full min-h-[44px] py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-sm font-extrabold tracking-wider uppercase cf-btn-press flex items-center justify-center gap-2 shadow-sm mt-2"
            >
              <span>
                {busy
                  ? vi
                    ? 'Đang xử lý...'
                    : 'Authenticating...'
                  : mode === 'login'
                  ? vi
                    ? 'ĐĂNG NHẬP HỆ THỐNG'
                    : 'SIGN IN'
                  : vi
                  ? 'ĐĂNG KÝ TÀI KHOẢN'
                  : 'CREATE ACCOUNT'}
              </span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            {/* Quick 4-Role Switcher for Demo */}
            <div className="pt-4 border-t border-slate-200/90">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-2.5 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                <span>
                  {vi
                    ? 'ĐĂNG NHẬP NHANH 4 TÁC NHÂN MẪU (1-CLICK RBAC):'
                    : '1-CLICK DEMO ROLE ACCESS (RBAC):'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={busy}
                    onClick={() => handleQuickDemo(acc.email)}
                    className="min-h-[44px] px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-teal-50/70 border border-slate-200 hover:border-teal-500/40 text-left cf-btn-press"
                  >
                    <div className="text-xs font-extrabold text-slate-900">{acc.label}</div>
                    <div className="text-[11px] text-slate-600 truncate">{acc.roleDesc}</div>
                  </button>
                ))}
              </div>
            </div>
          </form>

          <div className="px-6 sm:px-8 py-4 bg-slate-50 border-t border-slate-200/90 text-center text-sm text-slate-600">
            {mode === 'login' ? (
              <>
                {vi ? 'Chưa có tài khoản CarFlow?' : "Don't have an account?"}{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="font-bold text-teal-700 hover:text-teal-800 hover:underline underline-offset-4 ml-1"
                >
                  {vi ? 'Đăng ký ngay' : 'Register now'}
                </button>
              </>
            ) : (
              <>
                {vi ? 'Đã có tài khoản?' : 'Already registered?'}{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-bold text-teal-700 hover:text-teal-800 hover:underline underline-offset-4 ml-1"
                >
                  {vi ? 'Đăng nhập' : 'Sign in'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Footer Security Banner */}
      <div className="relative z-10 text-center text-[11px] font-bold tracking-[0.18em] text-slate-500 uppercase">
        BANK-GRADE SECURITY &nbsp;|&nbsp; COMPLIANT ON-CHAIN IDENTITY
      </div>
    </div>
  );
}
