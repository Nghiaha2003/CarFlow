import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ArrowLeftRight, ShieldCheck, AlertCircle, ArrowRight, Wallet } from 'lucide-react';
import { apiClient } from '../../lib/apiClient';
import { formatVnd } from '../../lib/currency';

export default function TransferSharesModal({
  open,
  lang,
  assets,
  myBalances,
  onClose,
  onSuccess,
}) {
  const vi = lang === 'vi';
  const ownedAssets = assets.filter((a) => a.tokens?.[0] && (myBalances[a.tokens[0].id] || 0) > 0);

  const [step, setStep] = useState('form');
  const [assetTokenId, setAssetTokenId] = useState('');
  const [recipient, setRecipient] = useState('');
  const [shareAmount, setShareAmount] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setStep('form');
    setError('');
    setRecipient('');
    const firstId = ownedAssets[0]?.tokens?.[0]?.id || '';
    setAssetTokenId(firstId);
    const maxBal = firstId ? myBalances[firstId] || 0 : 0;
    setShareAmount(Math.min(10, Math.max(1, maxBal)));
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  if (!open) return null;

  const selectedAsset =
    ownedAssets.find((a) => a.tokens[0].id === assetTokenId) || ownedAssets[0] || null;
  const selectedToken = selectedAsset?.tokens?.[0] || null;
  const availableBalance = selectedToken ? myBalances[selectedToken.id] || 0 : 0;
  const unitPrice = selectedToken?.unitPrice || 10;
  const qty = Math.floor(Number(shareAmount || 0));
  const estTotalUsd = Math.max(0, qty) * unitPrice;

  const handleContinue = (e) => {
    e.preventDefault();
    setError('');
    if (!recipient.trim()) {
      setError(
        vi
          ? 'Vui lòng nhập email hoặc địa chỉ ví EVM của người nhận.'
          : 'Please enter the recipient email or EVM wallet address.'
      );
      return;
    }
    if (!Number.isFinite(qty) || qty <= 0) {
      setError(vi ? 'Số lượng cổ phần phải lớn hơn 0.' : 'Share quantity must be greater than 0.');
      return;
    }
    if (qty > availableBalance) {
      setError(
        vi
          ? `Số lượng vượt quá số dư khả dụng (${availableBalance.toLocaleString('vi-VN')} cổ phần).`
          : `Quantity exceeds available balance (${availableBalance.toLocaleString()} shares).`
      );
      return;
    }
    setStep('confirm');
  };

  const handleConfirmTransfer = async () => {
    if (!selectedToken) return;
    setError('');
    setBusy(true);
    try {
      const res = await apiClient('/api/v1/marketplace/transfer', {
        method: 'POST',
        body: JSON.stringify({
          assetTokenId: selectedToken.id,
          recipientEmailOrWallet: recipient.trim(),
          shareAmount: qty,
        }),
      });
      await onSuccess(res);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 cf-backdrop-in"
      onClick={() => !busy && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="transfer-modal-title"
        className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-5 cf-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="transfer-modal-title"
              className="text-lg font-extrabold text-slate-900 flex items-center gap-2"
            >
              <ArrowLeftRight className="w-5 h-5 text-teal-700" aria-hidden="true" />
              <span>
                {vi ? 'Chuyển nhượng Cổ phần Thứ cấp' : 'Secondary ERC-3643 Share Transfer'}
              </span>
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {step === 'confirm'
                ? vi
                  ? 'Bước 2/2: Kiểm tra kỹ thông tin trước khi thực thi on-chain.'
                  : 'Step 2/2: Review carefully before executing on-chain.'
                : vi
                ? 'Chuyển nhượng trực tiếp giữa 2 ví đã xác thực KYC ONCHAINID.'
                : 'Transfer shares directly between KYC-verified ONCHAINID wallets.'}
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            aria-label={vi ? 'Đóng cửa sổ' : 'Close dialog'}
            onClick={onClose}
            className="min-w-[38px] min-h-[38px] rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 transition"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Empty balance state */}
        {ownedAssets.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 text-center space-y-3">
            <Wallet className="w-9 h-9 text-slate-500 mx-auto" aria-hidden="true" />
            <p className="text-sm font-extrabold text-slate-900">
              {vi
                ? 'Bạn chưa có cổ phần nào để chuyển nhượng'
                : 'You currently hold no transferable shares'}
            </p>
            <p className="text-xs text-slate-600 max-w-sm mx-auto">
              {vi
                ? 'Hãy mua cổ phần phương tiện trên Sàn giao dịch xe trước, sau đó quay lại đây để chuyển nhượng thứ cấp.'
                : 'Purchase tokenized vehicle shares on the Marketplace first to transfer them.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <Link
                to="/marketplace"
                onClick={onClose}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-extrabold transition"
              >
                <span>{vi ? 'Khám phá Sàn giao dịch xe' : 'Explore Marketplace'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition"
              >
                {vi ? 'Đóng' : 'Close'}
              </button>
            </div>
          </div>
        ) : step === 'form' ? (
          <form onSubmit={handleContinue} className="space-y-4">
            <div>
              <label
                htmlFor="transfer-token-select"
                className="block text-[11px] font-bold uppercase text-slate-600 mb-1"
              >
                {vi ? 'Phương tiện muốn chuyển nhượng' : 'Vehicle Token'}
              </label>
              <select
                id="transfer-token-select"
                value={selectedToken?.id || ''}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setAssetTokenId(nextId);
                  const maxBal = myBalances[nextId] || 0;
                  setShareAmount((prev) => Math.min(Math.max(1, prev), maxBal || 1));
                  setError('');
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-teal-600"
              >
                {ownedAssets.map((a) => {
                  const tk = a.tokens[0];
                  const bal = myBalances[tk.id] || 0;
                  return (
                    <option key={tk.id} value={tk.id}>
                      {tk.tokenSymbol} — {a.vehicleName} ({vi ? 'Đang có' : 'Owned'}:{' '}
                      {bal.toLocaleString('vi-VN')} CP)
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label
                htmlFor="transfer-recipient-input"
                className="block text-[11px] font-bold uppercase text-slate-600 mb-1"
              >
                {vi ? 'Email hoặc Địa chỉ Ví người nhận *' : 'Recipient Email or Wallet *'}
              </label>
              <input
                id="transfer-recipient-input"
                type="text"
                required
                value={recipient}
                onChange={(e) => {
                  setRecipient(e.target.value);
                  if (error) setError('');
                }}
                placeholder="email@carflow.vn hoặc 0x..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label
                  htmlFor="transfer-qty-input"
                  className="text-[11px] font-bold uppercase text-slate-600"
                >
                  {vi ? 'Số lượng cổ phần *' : 'Share Quantity *'}
                </label>
                <span className="text-[11px] font-semibold text-teal-800 tabular-nums">
                  {vi ? 'Khả dụng' : 'Available'}: {availableBalance.toLocaleString('vi-VN')} CP
                </span>
              </div>
              <input
                id="transfer-qty-input"
                type="number"
                min="1"
                max={availableBalance}
                required
                value={shareAmount}
                onChange={(e) => {
                  setShareAmount(e.target.value);
                  if (error) setError('');
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold tabular-nums focus:outline-none focus:border-teal-600"
              />
              <div className="flex items-center gap-1.5 mt-2">
                {[
                  { label: '25%', val: Math.max(1, Math.floor(availableBalance * 0.25)) },
                  { label: '50%', val: Math.max(1, Math.floor(availableBalance * 0.5)) },
                  { label: vi ? 'Tối đa' : 'Max', val: availableBalance },
                ].map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => setShareAmount(chip.val)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-900 border border-slate-200 text-[11px] font-bold text-slate-700 transition"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-600 font-semibold">
                {vi ? 'Giá trị ước tính' : 'Estimated value'}{' '}
                <span className="font-normal">(@ {formatVnd(unitPrice)})</span>
              </span>
              <strong className="text-base font-extrabold text-teal-800 tabular-nums">
                {formatVnd(estTotalUsd)}
              </strong>
            </div>

            {error && (
              <p
                role="alert"
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition"
              >
                {vi ? 'Hủy' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-extrabold uppercase tracking-wider transition inline-flex items-center gap-1.5"
              >
                <span>{vi ? 'Tiếp tục & Xác nhận' : 'Continue & Review'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-600 font-semibold">{vi ? 'Phương tiện' : 'Vehicle'}</span>
                <strong className="text-slate-900 text-right">
                  {selectedAsset?.vehicleName} ({selectedToken?.tokenSymbol})
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-600 font-semibold">{vi ? 'Người nhận' : 'Recipient'}</span>
                <strong className="text-slate-900 font-mono break-all text-right">
                  {recipient.trim()}
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-600 font-semibold">{vi ? 'Số lượng chuyển' : 'Quantity'}</span>
                <strong className="text-slate-900 tabular-nums">
                  {qty.toLocaleString('vi-VN')} {selectedToken?.tokenSymbol}
                </strong>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between gap-2">
                <span className="text-slate-700 font-bold">{vi ? 'Giá trị ước tính' : 'Estimated Value'}</span>
                <strong className="text-base font-extrabold text-teal-800 tabular-nums">
                  {formatVnd(estTotalUsd)}
                </strong>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-900 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {vi
                  ? 'Smart Contract VehicleShareToken (ERC-3643) sẽ tự động kiểm tra chứng nhận KYC ONCHAINID của ví người nhận trước khi thực thi chuyển nhượng.'
                  : 'VehicleShareToken (ERC-3643) automatically verifies the recipient ONCHAINID KYC status before executing.'}
              </span>
            </div>

            {error && (
              <p
                role="alert"
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setStep('form');
                  setError('');
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold cf-btn-press"
              >
                {vi ? 'Quay lại' : 'Back'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleConfirmTransfer}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-xs font-extrabold uppercase tracking-wider cf-btn-press inline-flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>
                  {busy
                    ? vi
                      ? 'Đang xác thực & chuyển...'
                      : 'Verifying & transferring...'
                    : vi
                    ? 'Xác nhận Chuyển nhượng'
                    : 'Confirm Transfer'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
