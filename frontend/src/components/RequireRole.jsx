import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, ArrowLeft, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function RequireRole({ allowedRoles, children }) {
  const { user, authLoading } = useAuth();
  const { lang } = useLanguage();

  if (authLoading) {
    return <div className="h-64 rounded-3xl bg-white border border-slate-200 animate-pulse" />;
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto my-12 bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-sm">
        <Lock className="w-10 h-10 text-navy-900 mx-auto mb-3" aria-hidden="true" />
        <h1 className="text-xl font-extrabold text-slate-900 mb-2">
          {lang === 'vi' ? 'Vui lòng đăng nhập để truy cập' : 'Sign In Required'}
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          {lang === 'vi'
            ? 'Trang này thuộc khu vực nội bộ. Hãy đăng nhập bằng tài khoản phù hợp để tiếp tục.'
            : 'This page is restricted. Please sign in with an authorized account to continue.'}
        </p>
        <Link
          to="/login"
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-brand-blue hover:bg-blue-700 text-white text-sm font-bold transition"
        >
          <LogIn className="w-4 h-4" aria-hidden="true" />
          <span>{lang === 'vi' ? 'Tới trang Đăng nhập' : 'Go to Sign In'}</span>
        </Link>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const homePath = user.role === 'OPERATOR' ? '/operations' : '/command-center';
    return (
      <div
        role="alert"
        className="max-w-lg mx-auto my-12 bg-white rounded-3xl border border-rose-200 p-8 text-center shadow-sm"
      >
        <Lock className="w-10 h-10 text-rose-600 mx-auto mb-3" aria-hidden="true" />
        <h1 className="text-xl font-extrabold text-slate-900 mb-2">
          {lang === 'vi' ? 'Không có quyền truy cập' : 'Access Denied'}
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          {lang === 'vi'
            ? `Tài khoản hiện tại (${user.role}) không được phép xem trang này. Vai trò được phép: ${allowedRoles.join(', ')}.`
            : `Your current role (${user.role}) does not have access to this page. Required: ${allowedRoles.join(', ')}.`}
        </p>
        <Link
          to={homePath}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-bold transition"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{lang === 'vi' ? 'Quay lại trang chính' : 'Return Home'}</span>
        </Link>
      </div>
    );
  }

  return children;
}
