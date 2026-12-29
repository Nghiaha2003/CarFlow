import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Activity, Cpu, Copy, Check, Plus } from 'lucide-react';
import { formatVnd, formatVndCompact } from '../../lib/currency';

function shortAddr(addr) {
  if (!addr || addr.length < 14) return addr || '-';
  return `${addr.slice(0, 8)}...${addr.slice(-6)}`;
}

export default function OnboardingTab({
  lang,
  pendingAssets,
  tokenizedAssets,
  coreContracts,
  busyId,
  onApprove,
}) {
  const [copiedKey, setCopiedKey] = useState(null);

  const handleCopy = (key, value) => {
    if (!value) return;
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-8 space-y-5">
        {pendingAssets.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/90 p-8 text-center shadow-sm">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2.5" aria-hidden="true" />
            <h2 className="text-base font-extrabold text-slate-900">
              {lang === 'vi'
                ? 'Tất cả hồ sơ xe chờ duyệt đã được Token hóa!'
                : 'All pending vehicles have been tokenized on-chain!'}
            </h2>
            <p className="text-xs text-slate-600 mt-1 max-w-md mx-auto">
              {lang === 'vi'
                ? 'Bạn có thể sang mục "Hồ sơ Tài sản Xe" để khai báo thêm phương tiện mới rồi quay lại đây phê duyệt đúc cổ phần ERC-3643.'
                : 'Declare a new vehicle in Vehicle Onboarding and return here to deploy its ERC-3643 contracts.'}
            </p>
            <Link
              to="/my-vehicles"
              className="mt-4 inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'vi' ? 'Khai báo xe mới' : 'Register New Vehicle'}</span>
            </Link>
          </div>
        ) : (
          pendingAssets.map((asset) => (
            <div
              key={asset.id}
              className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-sm space-y-5"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold text-slate-900">
                  {lang === 'vi' ? 'Token hóa xe mới' : 'New Vehicle Tokenization'} — {asset.assetCode}
                </h2>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-900">
                  {lang === 'vi' ? 'CHỜ DUYỆT' : 'PENDING_REVIEW'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="text-[10px] font-bold uppercase text-slate-600">
                    {lang === 'vi' ? 'DÒNG XE' : 'VEHICLE MODEL'}
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">{asset.vehicleName}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="text-[10px] font-bold uppercase text-slate-600">
                    {lang === 'vi' ? 'SỐ KHUNG (VIN)' : 'VIN'}
                  </div>
                  <div className="text-sm font-mono font-bold text-slate-900 mt-0.5">
                    {asset.chassisNumber}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="text-[10px] font-bold uppercase text-slate-600">
                    {lang === 'vi' ? 'NĂM & PHÂN KHÚC' : 'YEAR & SEGMENT'}
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {asset.manufactureYear} · {asset.vehicleSegment}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="text-[10px] font-bold uppercase text-slate-600">
                    {lang === 'vi' ? 'BIỂN SỐ' : 'LICENSE PLATE'}
                  </div>
                  <div className="text-sm font-mono font-bold text-slate-900 mt-0.5">
                    {asset.licensePlate}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-600">
                    {lang === 'vi' ? 'ĐỊNH GIÁ TÀI SẢN' : 'PURCHASE VALUATION'}
                  </div>
                  <div className="text-xl font-extrabold text-slate-900 tabular-nums">
                    {formatVndCompact(asset.estimatedValue, lang)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-600">
                    {lang === 'vi'
                      ? `CỔ PHẦN ĐÚC (@ ${formatVnd(10)})`
                      : `ERC-3643 SHARES TO MINT (@ ${formatVnd(10)})`}
                  </div>
                  <div className="text-xl font-extrabold text-teal-700 tabular-nums">
                    {Math.round(asset.estimatedValue / 10).toLocaleString()}{' '}
                    {lang === 'vi' ? 'CỔ PHẦN' : 'SHARES'}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-600">
                    {lang === 'vi' ? 'CHỨNG TỪ IPFS' : 'IPFS PROOFS'}
                  </div>
                  <div className="text-sm font-bold text-slate-800">
                    {asset.documents?.length || 0} {lang === 'vi' ? 'chứng từ' : 'files'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={busyId === asset.id}
                  onClick={() => onApprove(asset, 'APPROVE')}
                  className="flex-1 min-h-[44px] py-3.5 px-5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-xs font-extrabold uppercase tracking-wider transition"
                >
                  {busyId === asset.id
                    ? lang === 'vi'
                      ? 'Đang triển khai hợp đồng ERC-3643 & ERC-4626...'
                      : 'Deploying ERC-3643 & ERC-4626 contracts...'
                    : lang === 'vi'
                    ? 'Phê duyệt & Đúc Hợp đồng ERC-3643 + ERC-4626 On-chain'
                    : 'Approve & Deploy ERC-3643 + ERC-4626 On-Chain'}
                </button>
                <button
                  type="button"
                  disabled={busyId === asset.id}
                  onClick={() => onApprove(asset, 'REJECT')}
                  className="min-h-[44px] py-3.5 px-4 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition"
                >
                  {lang === 'vi' ? 'Từ chối' : 'Reject'}
                </button>
              </div>
            </div>
          ))
        )}

        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-600 mb-3">
            {lang === 'vi'
              ? `Phương tiện đã Token hóa trên EVM (${tokenizedAssets.length})`
              : `Live On-Chain Tokenized Fleet (${tokenizedAssets.length})`}
          </h2>
          <div className="space-y-2.5">
            {tokenizedAssets.map((a) => {
              const tk = a.tokens?.[0];
              const shareKey = `share-${a.id}`;
              const vaultKey = `vault-${a.id}`;
              return (
                <div
                  key={a.id}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
                >
                  <div className="min-w-0 space-y-1">
                    <div>
                      <span className="font-extrabold text-slate-900">{a.vehicleName}</span>{' '}
                      <span className="text-slate-600 font-semibold">({a.assetCode})</span>
                    </div>
                    {tk && (
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-600">
                        <button
                          type="button"
                          onClick={() => handleCopy(shareKey, tk.contractAddress)}
                          title={tk.contractAddress}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 hover:border-teal-600 text-slate-700 transition"
                        >
                          <span>ERC-3643: {shortAddr(tk.contractAddress)}</span>
                          {copiedKey === shareKey ? (
                            <Check className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3 h-3 text-slate-500" aria-hidden="true" />
                          )}
                        </button>
                        {tk.vaultAddress && (
                          <button
                            type="button"
                            onClick={() => handleCopy(vaultKey, tk.vaultAddress)}
                            title={tk.vaultAddress}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 hover:border-teal-600 text-slate-700 transition"
                          >
                            <span>Vault: {shortAddr(tk.vaultAddress)}</span>
                            {copiedKey === vaultKey ? (
                              <Check className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3 h-3 text-slate-500" aria-hidden="true" />
                            )}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-bold shrink-0 self-start sm:self-center">
                    {tk ? `${tk.totalSupply.toLocaleString()} ${tk.tokenSymbol}` : 'TOKENIZED'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 space-y-5">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-3.5">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-800 flex items-center gap-2">
            <Activity className="w-4 h-4 text-teal-700" aria-hidden="true" />
            <span>{lang === 'vi' ? 'TRẠNG THÁI HỆ THỐNG' : 'PIPELINE STATS'}</span>
          </h2>
          {[
            { label: lang === 'vi' ? 'Đối chiếu VIN' : 'VIN verification', status: lang === 'vi' ? 'HOÀN TẤT' : 'COMPLETE', color: 'text-emerald-700' },
            { label: lang === 'vi' ? 'Hồ sơ IPFS' : 'Title document IPFS', status: lang === 'vi' ? 'SẴN SÀNG' : 'READY', color: 'text-teal-700' },
            { label: lang === 'vi' ? 'Tuân thủ ERC-3643' : 'ERC-3643 Compliance', status: lang === 'vi' ? 'HOẠT ĐỘNG' : 'ACTIVE', color: 'text-emerald-700' },
            { label: lang === 'vi' ? 'Node EVM RPC' : 'Besu / EVM RPC Node', status: lang === 'vi' ? 'ĐỒNG BỘ' : 'SYNCED', color: 'text-teal-700' },
          ].map((row) => (
            <div
              key={row.label}
              className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs"
            >
              <span className="font-semibold text-slate-700">{row.label}</span>
              <span className={`font-extrabold tracking-wider ${row.color}`}>{row.status}</span>
            </div>
          ))}
        </div>

        {coreContracts && (
          <div className="bg-navy-900 text-white rounded-3xl border border-navy-700 p-6 space-y-3 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-teal-300 uppercase tracking-wider">
              <Cpu className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'vi' ? 'HỢP ĐỒNG LÕI ĐÃ TRIỂN KHAI' : 'DEPLOYED CORE SMART CONTRACTS'}</span>
            </div>
            {Object.entries(coreContracts).map(([name, addr]) => {
              const key = `core-${name}`;
              return (
                <div
                  key={name}
                  className="p-3 rounded-xl bg-navy-800/80 border border-white/10 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-slate-200">{name}</div>
                    <div className="text-[11px] font-mono text-teal-300 mt-0.5" title={addr}>
                      {shortAddr(addr)}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={lang === 'vi' ? `Sao chép địa chỉ ${name}` : `Copy ${name} address`}
                    onClick={() => handleCopy(key, addr)}
                    className="min-w-[34px] min-h-[34px] rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-slate-200 shrink-0 transition"
                  >
                    {copiedKey === key ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
