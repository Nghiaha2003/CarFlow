import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Activity,
  Cpu,
  Copy,
  Check,
  Plus,
  X,
  XCircle,
  AlertTriangle,
  FileCheck2,
  ExternalLink,
} from 'lucide-react';
import { formatVnd, formatVndCompact } from '../../lib/currency';

const REJECT_PRESETS = {
  vi: [
    'Thiếu giấy đăng ký xe hoặc giấy đăng kiểm hợp lệ.',
    'Ảnh hồ sơ mờ, không đối chiếu được số khung (VIN).',
    'Định giá xe chưa khớp với tài liệu minh chứng.',
  ],
  en: [
    'Missing valid registration or inspection certificate.',
    'Document scan is unreadable; VIN cannot be verified.',
    'Declared valuation does not match supporting documents.',
  ],
};

function shortAddr(addr) {
  if (!addr || addr.length < 14) return addr || '-';
  return `${addr.slice(0, 8)}...${addr.slice(-6)}`;
}

export default function OnboardingTab({
  lang,
  pendingAssets,
  rejectedAssets = [],
  tokenizedAssets,
  coreContracts,
  busyId,
  onApprove,
}) {
  const [copiedKey, setCopiedKey] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');

  const isRejectBusy = rejectTarget && busyId === rejectTarget.id;

  useEffect(() => {
    if (!rejectTarget) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isRejectBusy) {
        setRejectTarget(null);
        setRejectReason('');
        setRejectError('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rejectTarget, isRejectBusy]);

  const handleCopy = (key, value) => {
    if (!value) return;
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
  };

  const openRejectModal = (asset) => {
    setRejectTarget(asset);
    setRejectReason('');
    setRejectError('');
  };

  const closeRejectModal = () => {
    if (isRejectBusy) return;
    setRejectTarget(null);
    setRejectReason('');
    setRejectError('');
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    const trimmed = rejectReason.trim();
    if (!trimmed) {
      setRejectError(
        lang === 'vi'
          ? 'Bắt buộc nhập lý do từ chối để chủ tài sản nắm được và cập nhật lại hồ sơ.'
          : 'A rejection reason is required so the owner can update the dossier.'
      );
      return;
    }
    setRejectError('');
    const ok = await onApprove(rejectTarget, 'REJECT', trimmed);
    if (ok) {
      setRejectTarget(null);
      setRejectReason('');
      setRejectError('');
    }
  };

  const presets = REJECT_PRESETS[lang] || REJECT_PRESETS.vi;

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
                <div className="min-w-0">
                  <h2 className="text-xl font-extrabold text-slate-900">
                    {lang === 'vi' ? 'Token hóa xe mới' : 'New Vehicle Tokenization'} — {asset.assetCode}
                  </h2>
                  {asset.owner?.fullName && (
                    <p className="text-xs text-slate-600 mt-0.5">
                      {lang === 'vi' ? 'Chủ tài sản' : 'Owner'}: <strong>{asset.owner.fullName}</strong>
                      {asset.owner.email ? ` (${asset.owner.email})` : ''}
                    </p>
                  )}
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-900 shrink-0">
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

              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                  <FileCheck2 className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                  <span>
                    {lang === 'vi'
                      ? `Hồ sơ minh chứng IPFS (${asset.documents?.length || 0})`
                      : `IPFS Legal Proofs (${asset.documents?.length || 0})`}
                  </span>
                </div>
                {asset.documents?.length > 0 ? (
                  <div className="space-y-2">
                    {asset.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-2.5 rounded-xl bg-white border border-slate-200/80 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="uppercase text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                              {doc.documentType}
                            </span>
                            <span className="font-bold text-slate-800 truncate">{doc.fileName}</span>
                          </div>
                          <div className="text-[11px] font-mono text-slate-600 truncate mt-0.5">
                            CID: {doc.ipfsCid}
                          </div>
                        </div>
                        {doc.fileUrl && (
                          <a
                            href={doc.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 hover:underline shrink-0"
                          >
                            <span>{lang === 'vi' ? 'Xem' : 'View'}</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {lang === 'vi'
                        ? 'Chưa có chứng từ IPFS tải lên. Nên kiểm tra kỹ hoặc từ chối kèm lý do để chủ xe bổ sung.'
                        : 'No IPFS documents uploaded yet. Consider rejecting with a reason to request proofs.'}
                    </span>
                  </p>
                )}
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
                  onClick={() => openRejectModal(asset)}
                  className="min-h-[44px] py-3.5 px-4 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition"
                >
                  {lang === 'vi' ? 'Từ chối' : 'Reject'}
                </button>
              </div>
            </div>
          ))
        )}

        {rejectedAssets.length > 0 && (
          <div className="bg-white rounded-3xl border border-rose-200/80 p-6 shadow-sm">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-rose-800 mb-3 flex items-center gap-2">
              <XCircle className="w-4 h-4 text-rose-600" aria-hidden="true" />
              <span>
                {lang === 'vi'
                  ? `Hồ sơ đã từ chối (${rejectedAssets.length})`
                  : `Rejected Applications (${rejectedAssets.length})`}
              </span>
            </h2>
            <div className="space-y-3">
              {rejectedAssets.map((a) => {
                const latestRejected =
                  a.tokenizationRequests?.find((r) => r.requestStatus === 'rejected') ||
                  a.tokenizationRequests?.[0];
                return (
                  <div
                    key={a.id}
                    className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-extrabold text-slate-900">{a.vehicleName}</span>{' '}
                        <span className="text-slate-600 font-semibold">
                          ({a.assetCode} · {a.licensePlate})
                        </span>
                        {a.owner?.fullName && (
                          <span className="text-slate-600"> · {a.owner.fullName}</span>
                        )}
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-900 font-bold text-[10px]">
                        {lang === 'vi' ? 'BỊ TỪ CHỐI' : 'REJECTED'}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-rose-200/80 text-rose-900">
                      <span className="font-bold">
                        {lang === 'vi' ? 'Lý do từ chối: ' : 'Rejection reason: '}
                      </span>
                      <span>
                        {latestRejected?.reviewNote ||
                          (lang === 'vi' ? 'Chưa ghi nhận lý do.' : 'No reason recorded.')}
                      </span>
                    </div>
                    <div className="text-[11px] text-rose-800/90 flex flex-wrap items-center gap-2">
                      {latestRejected?.reviewer?.fullName && (
                        <span>
                          {lang === 'vi' ? 'Người duyệt' : 'Reviewed by'}:{' '}
                          <strong>{latestRejected.reviewer.fullName}</strong>
                        </span>
                      )}
                      {latestRejected?.reviewedAt && (
                        <span>
                          · {new Date(latestRejected.reviewedAt).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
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

      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 cf-backdrop-in"
          onClick={closeRejectModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-modal-title"
            className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-4 cf-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="reject-modal-title" className="text-lg font-extrabold text-slate-900">
                  {lang === 'vi' ? 'Từ chối hồ sơ phương tiện' : 'Reject Vehicle Dossier'}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  <strong>{rejectTarget.vehicleName}</strong> ({rejectTarget.assetCode} ·{' '}
                  {rejectTarget.licensePlate})
                  {rejectTarget.owner?.fullName ? ` — ${rejectTarget.owner.fullName}` : ''}
                </p>
              </div>
              <button
                type="button"
                aria-label={lang === 'vi' ? 'Đóng cửa sổ' : 'Close dialog'}
                disabled={isRejectBusy}
                onClick={closeRejectModal}
                className="min-w-[36px] min-h-[36px] rounded-xl border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-600 cf-btn-press"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleConfirmReject} className="space-y-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {lang === 'vi' ? 'Gợi ý lý do nhanh' : 'Quick reason templates'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {presets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setRejectReason(preset);
                        setRejectError('');
                      }}
                      className="text-left text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-800 hover:border-rose-200 border border-slate-200 text-slate-700 transition"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="reject-reason-input"
                  className="block text-xs font-bold text-slate-800 mb-1.5"
                >
                  {lang === 'vi' ? 'Lý do từ chối' : 'Rejection Reason'}{' '}
                  <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="reject-reason-input"
                  required
                  autoFocus
                  rows={4}
                  value={rejectReason}
                  onChange={(e) => {
                    setRejectReason(e.target.value);
                    if (rejectError && e.target.value.trim()) setRejectError('');
                  }}
                  placeholder={
                    lang === 'vi'
                      ? 'Nhập rõ thiếu sót của hồ sơ để chủ tài sản cập nhật và gửi duyệt lại...'
                      : 'Describe what is missing or invalid so the owner can update and resubmit...'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
                />
                {rejectError && (
                  <p role="alert" className="text-xs font-semibold text-rose-700 mt-1.5">
                    {rejectError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={isRejectBusy}
                  onClick={closeRejectModal}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold cf-btn-press"
                >
                  {lang === 'vi' ? 'Hủy' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={!rejectReason.trim() || isRejectBusy}
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-extrabold uppercase tracking-wider cf-btn-press"
                >
                  {isRejectBusy
                    ? lang === 'vi'
                      ? 'Đang gửi từ chối...'
                      : 'Rejecting...'
                    : lang === 'vi'
                    ? 'Xác nhận từ chối'
                    : 'Confirm Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
