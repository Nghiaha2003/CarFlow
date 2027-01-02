import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Copy, Check, CheckCircle2, Clock, AlertCircle, ExternalLink } from 'lucide-react';
import { formatVnd } from '../../lib/currency';

const STATUS_META = {
  success: {
    vi: 'Thành công',
    en: 'Success',
    cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Icon: CheckCircle2,
  },
  pending: {
    vi: 'Đang xử lý',
    en: 'Pending',
    cls: 'bg-amber-50 text-amber-800 border-amber-200',
    Icon: Clock,
  },
  failed: {
    vi: 'Thất bại',
    en: 'Failed',
    cls: 'bg-rose-50 text-rose-800 border-rose-200',
    Icon: AlertCircle,
  },
};

export default function TransactionReceiptModal({ tx, lang, txTypeMeta, onClose }) {
  const [copiedKey, setCopiedKey] = useState(null);
  const vi = lang === 'vi';

  useEffect(() => {
    if (!tx) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tx, onClose]);

  if (!tx) return null;

  const copyValue = (key, value) => {
    if (!value) return;
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
  };

  const typeInfo = txTypeMeta[tx.transactionType] || {
    vi: tx.transactionType,
    en: tx.transactionType,
    cls: 'bg-slate-100 text-slate-800 border border-slate-200',
  };
  const statusInfo = STATUS_META[tx.transactionStatus] || STATUS_META.success;
  const StatusIcon = statusInfo.Icon;
  const asset = tx.assetToken?.asset;
  const unitPrice = tx.unitPrice ?? tx.assetToken?.unitPrice ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 cf-backdrop-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-receipt-title"
        className="bg-white rounded-3xl border border-slate-200 max-w-xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto cf-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <h2 id="tx-receipt-title" className="text-lg font-extrabold text-slate-900">
              {vi ? 'Biên lai Giao dịch On-chain' : 'On-Chain Transaction Receipt'}
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className={`px-2.5 py-0.5 rounded-full font-bold ${typeInfo.cls}`}>
                {vi ? typeInfo.vi : typeInfo.en}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold border ${statusInfo.cls}`}
              >
                <StatusIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{vi ? statusInfo.vi : statusInfo.en}</span>
              </span>
            </div>
          </div>
          <button
            type="button"
            aria-label={vi ? 'Đóng biên lai' : 'Close receipt'}
            onClick={onClose}
            className="min-w-[38px] min-h-[38px] rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 cf-btn-press"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Highlight Strip */}
        <div className="rounded-2xl bg-navy-900 text-white p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
              {vi ? 'Tổng giá trị' : 'Total Value'}
            </div>
            <div className="text-lg font-extrabold text-teal-300 tabular-nums mt-0.5">
              {formatVnd(tx.totalValue)}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
              {vi ? 'Số lượng cổ phần' : 'Share Quantity'}
            </div>
            <div className="text-base font-extrabold text-white tabular-nums mt-0.5">
              {tx.tokenAmount.toLocaleString('vi-VN')} {tx.assetToken?.tokenSymbol}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
              {vi ? 'Đơn giá ghi nhận' : 'Unit Price'}
            </div>
            <div className="text-base font-bold text-slate-100 tabular-nums mt-0.5">
              {unitPrice > 0 ? formatVnd(unitPrice) : vi ? 'Phân phối cổ tức' : 'Dividend payout'}
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold uppercase text-slate-600">
                {vi ? 'Phương tiện liên quan' : 'Vehicle Asset'}
              </div>
              <div className="font-extrabold text-slate-900 mt-0.5">
                {asset?.vehicleName || '-'}{' '}
                <span className="font-semibold text-slate-600">({asset?.assetCode || '-'})</span>
              </div>
            </div>
            {asset?.id && (
              <Link
                to={`/marketplace/${asset.id}`}
                onClick={onClose}
                className="inline-flex items-center gap-1 font-bold text-teal-700 hover:underline shrink-0"
              >
                <span>{vi ? 'Xem hồ sơ xe' : 'View vehicle'}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="text-[10px] font-bold uppercase text-slate-600">
                {vi ? 'Bên gửi' : 'From'}
              </div>
              <div className="font-bold text-slate-900 mt-1 flex items-center gap-1.5 flex-wrap">
                <span>
                  {tx.fromUser?.fullName || (vi ? 'Quỹ Phát hành / Vault' : 'Treasury / Vault')}
                </span>
                {tx.fromUser?.isSelf && (
                  <span className="px-1.5 py-0.5 rounded bg-teal-100 text-teal-900 text-[10px] font-extrabold">
                    {vi ? 'Bạn' : 'You'}
                  </span>
                )}
              </div>
              {tx.fromUser?.walletAddress && tx.fromUser.walletAddress !== tx.fromUser.fullName && (
                <div className="font-mono text-[11px] text-slate-600 break-all mt-0.5">
                  {tx.fromUser.walletAddress}
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="text-[10px] font-bold uppercase text-slate-600">
                {vi ? 'Bên nhận' : 'To'}
              </div>
              <div className="font-bold text-slate-900 mt-1 flex items-center gap-1.5 flex-wrap">
                <span>{tx.toUser?.fullName || '-'}</span>
                {tx.toUser?.isSelf && (
                  <span className="px-1.5 py-0.5 rounded bg-teal-100 text-teal-900 text-[10px] font-extrabold">
                    {vi ? 'Bạn' : 'You'}
                  </span>
                )}
              </div>
              {tx.toUser?.walletAddress && tx.toUser.walletAddress !== tx.toUser.fullName && (
                <div className="font-mono text-[11px] text-slate-600 break-all mt-0.5">
                  {tx.toUser.walletAddress}
                </div>
              )}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold uppercase text-slate-600">
                {vi ? 'Thời gian ghi nhận' : 'Timestamp'}
              </div>
              <div className="font-bold text-slate-900 mt-0.5 tabular-nums">
                {tx.createdAt
                  ? new Date(tx.createdAt).toLocaleString(vi ? 'vi-VN' : 'en-US')
                  : '-'}
              </div>
            </div>
          </div>

          {/* Copyable on-chain hashes */}
          {[
            {
              key: 'txHash',
              label: vi ? 'Mã giao dịch Blockchain (tx_hash)' : 'Blockchain Transaction Hash',
              value: tx.blockchainTxHash,
            },
            {
              key: 'shareContract',
              label: vi ? 'Hợp đồng cổ phần ERC-3643' : 'ERC-3643 Share Contract',
              value: tx.assetToken?.contractAddress,
            },
            tx.assetToken?.vaultAddress
              ? {
                  key: 'vaultContract',
                  label: vi ? 'Hợp đồng quỹ cổ tức ERC-4626' : 'ERC-4626 Dividend Vault',
                  value: tx.assetToken.vaultAddress,
                }
              : null,
          ]
            .filter(Boolean)
            .map((row) => (
              <div
                key={row.key}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase text-slate-600">{row.label}</div>
                  <div className="font-mono text-[11px] text-slate-800 break-all mt-1">
                    {row.value || '-'}
                  </div>
                </div>
                {row.value && (
                  <button
                    type="button"
                    aria-label={vi ? `Sao chép ${row.label}` : `Copy ${row.label}`}
                    onClick={() => copyValue(row.key, row.value)}
                    className="min-w-[36px] min-h-[36px] rounded-xl bg-white border border-slate-200 hover:border-teal-600 text-slate-700 flex items-center justify-center shrink-0 cf-btn-press"
                  >
                    {copiedKey === row.key ? (
                      <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Copy className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                )}
              </div>
            ))}
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-extrabold uppercase tracking-wider cf-btn-press"
          >
            {vi ? 'Đóng' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
