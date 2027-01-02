import React from 'react';

export default function UsersTab({ lang, users, usersLoading, currentUserId, busyId, onToggleStatus }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm overflow-x-auto">
      <h2 className="text-base font-extrabold text-slate-900 mb-1">
        {lang === 'vi' ? 'Quản lý Tài khoản Người dùng' : 'User Account Management'}
      </h2>
      <p className="text-xs text-slate-600 mb-4">
        {lang === 'vi'
          ? 'Xem danh sách tài khoản và khóa / mở khóa quyền truy cập.'
          : 'View all accounts and lock / unlock access.'}
      </p>
      {usersLoading ? (
        <p className="text-xs text-slate-600 py-8 text-center">
          {lang === 'vi' ? 'Đang tải...' : 'Loading...'}
        </p>
      ) : (
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-600 uppercase tracking-wider">
              <th className="py-3 pr-4">{lang === 'vi' ? 'Người dùng' : 'User'}</th>
              <th className="py-3 pr-4">{lang === 'vi' ? 'Vai trò' : 'Role'}</th>
              <th className="py-3 pr-4">{lang === 'vi' ? 'SĐT' : 'Phone'}</th>
              <th className="py-3 pr-4">KYC</th>
              <th className="py-3 pr-4">{lang === 'vi' ? 'Trạng thái' : 'Status'}</th>
              <th className="py-3 text-right">{lang === 'vi' ? 'Thao tác' : 'Action'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id} className="cf-row-hover">
                <td className="py-3.5 pr-4">
                  <div className="font-bold text-slate-900">{u.fullName}</div>
                  <div className="text-slate-600">{u.email}</div>
                </td>
                <td className="py-3.5 pr-4 font-bold text-slate-700">{u.role}</td>
                <td className="py-3.5 pr-4 text-slate-600">{u.phoneNumber || '-'}</td>
                <td className="py-3.5 pr-4">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-bold ${
                      u.kycStatus === 'VERIFIED'
                        ? 'bg-emerald-100 text-emerald-900'
                        : u.kycStatus === 'PENDING'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {u.kycStatus}
                  </span>
                </td>
                <td className="py-3.5 pr-4">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-bold ${
                      u.status === 'active'
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {u.status === 'active'
                      ? lang === 'vi'
                        ? 'Hoạt động'
                        : 'Active'
                      : lang === 'vi'
                      ? 'Đã khóa'
                      : 'Locked'}
                  </span>
                </td>
                <td className="py-3.5 text-right">
                  {u.id === currentUserId ? (
                    <span className="text-slate-600 font-semibold">{lang === 'vi' ? 'Bạn' : 'You'}</span>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === `user-${u.id}`}
                      onClick={() => onToggleStatus(u)}
                      className={`px-3 py-1.5 rounded-lg font-bold cf-btn-press disabled:opacity-40 ${
                        u.status === 'active'
                          ? 'border border-rose-200 text-rose-700 hover:bg-rose-50'
                          : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                      }`}
                    >
                      {busyId === `user-${u.id}`
                        ? '...'
                        : u.status === 'active'
                        ? lang === 'vi'
                          ? 'Khóa'
                          : 'Lock'
                        : lang === 'vi'
                        ? 'Mở khóa'
                        : 'Unlock'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
