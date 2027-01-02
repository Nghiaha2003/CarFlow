import React from 'react';

export default function KycTab({ lang, users, busyId, onVerifyKyc }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm overflow-x-auto">
      <h2 className="text-base font-extrabold text-slate-900 mb-1">
        {lang === 'vi'
          ? 'Quản lý Danh sách Tuân thủ ONCHAINID (Chuẩn ERC-3643)'
          : 'ERC-3643 ONCHAINID Investor Whitelist Management'}
      </h2>
      <p className="text-xs text-slate-600 mb-4">
        {lang === 'vi'
          ? 'Duyệt hoặc thu hồi chứng nhận KYC trực tiếp trên hợp đồng thông minh OnchainIdentityRegistry.'
          : 'Register or revoke KYC claims directly on the OnchainIdentityRegistry smart contract.'}
      </p>
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="border-b border-slate-200 text-slate-600 uppercase tracking-wider">
            <th className="py-3 pr-4">{lang === 'vi' ? 'Người dùng' : 'User'}</th>
            <th className="py-3 pr-4">{lang === 'vi' ? 'Vai trò' : 'Role'}</th>
            <th className="py-3 pr-4">{lang === 'vi' ? 'Ví Web3' : 'Wallet'}</th>
            <th className="py-3 pr-4">{lang === 'vi' ? 'Trạng thái KYC' : 'KYC Status'}</th>
            <th className="py-3 text-right">{lang === 'vi' ? 'Thao tác On-chain' : 'On-Chain Action'}</th>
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
              <td className="py-3.5 pr-4 font-mono text-slate-600">
                {u.walletAddress
                  ? `${u.walletAddress.slice(0, 8)}...${u.walletAddress.slice(-6)}`
                  : lang === 'vi'
                  ? 'Chưa liên kết'
                  : 'Unlinked'}
              </td>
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
              <td className="py-3.5 text-right space-x-2">
                {u.kycStatus !== 'VERIFIED' ? (
                  <button
                    type="button"
                    disabled={!u.walletAddress || busyId === u.id}
                    onClick={() => onVerifyKyc(u, true)}
                    className="px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-40 text-white font-bold cf-btn-press"
                  >
                    {busyId === u.id
                      ? '...'
                      : lang === 'vi'
                      ? 'Duyệt KYC On-chain'
                      : 'Verify KYC'}
                  </button>
                ) : (
                  u.role !== 'ADMIN' && (
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => onVerifyKyc(u, false)}
                      className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-bold cf-btn-press"
                    >
                      {lang === 'vi' ? 'Thu hồi KYC' : 'Revoke KYC'}
                    </button>
                  )
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
