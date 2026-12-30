import React, { useEffect, useState, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { ArrowLeftRight, ShieldCheck, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { apiClient } from '../lib/apiClient';
import { formatVnd } from '../lib/currency';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const TX_TYPE_META = {
  buy: { vi: 'Mua cổ phần', en: 'Buy', cls: 'bg-teal-50 text-teal-900 border border-teal-200' },
  mint: { vi: 'Phát hành', en: 'Mint', cls: 'bg-emerald-50 text-emerald-900 border border-emerald-200' },
  transfer: { vi: 'Chuyển nhượng', en: 'Transfer', cls: 'bg-slate-100 text-slate-800 border border-slate-200' },
  sell: { vi: 'Bán cổ phần', en: 'Sell', cls: 'bg-amber-50 text-amber-900 border border-amber-200' },
  dividend_claim: { vi: 'Rút cổ tức', en: 'Dividend Claim', cls: 'bg-navy-900/10 text-navy-900 border border-navy-900/20' },
};

export default function TransfersPage() {
  const { user, authLoading } = useAuth();
  const { lang } = useLanguage();

  const [txs, setTxs] = useState([]);
  const [assets, setAssets] = useState([]);
  const [myBalances, setMyBalances] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [assetTokenId, setAssetTokenId] = useState('');
  const [recipient, setRecipient] = useState('');
  const [shareAmount, setShareAmount] = useState(10);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadData = useCallback(async (signal) => {
    try {
      setLoading(true);
      setLoadError(null);
      const [txRes, mktRes] = await Promise.all([
        apiClient('/api/v1/marketplace/transactions', { signal }),
        apiClient('/api/v1/marketplace/assets', { signal }),
      ]);
      if (!signal?.aborted) {
        const balances = txRes.myBalances || {};
        setTxs(txRes.transactions || []);
        setMyBalances(balances);
        const tokenized = (mktRes.assets || []).filter((a) => a.tokens?.[0]);
        setAssets(tokenized);
        const preferred = tokenized.find((a) => (balances[a.tokens[0].id] || 0) > 0) || tokenized[0];
        if (preferred?.tokens?.[0]?.id) {
          setAssetTokenId((prev) => prev || preferred.tokens[0].id);
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError' && !signal?.aborted) {
        setLoadError(
          err.message ||
            (lang === 'vi'
              ? 'Không thể tải lịch sử giao dịch. Vui lòng thử lại.'
              : 'Failed to load transaction ledger. Please try again.')
        );
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    if (authLoading || user?.role === 'OPERATOR') return undefined;
    const controller = new AbortController();
    loadData(controller.signal);
    return () => controller.abort();
  }, [loadData, authLoading, user?.id, user?.role]);

  if (authLoading) {
    return <div className="h-64 rounded-3xl bg-white border border-slate-200 animate-pulse" />;
  }

  if (user?.role === 'OPERATOR') {
    return <Navigate to="/operations" replace />;
  }

  const canTransfer = Boolean(user && ['INVESTOR', 'OWNER', 'ADMIN'].includes(user.role));

  const handleTransfer = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setBusy(true);
    try {
      const res = await apiClient('/api/v1/marketplace/transfer', {
        method: 'POST',
        body: JSON.stringify({
          assetTokenId,
          recipientEmailOrWallet: recipient,
          shareAmount: Number(shareAmount),
        }),
      });
      setFeedback({ type: 'success', text: `${res.message} · Tx: ${res.txHash}` });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-2">
          {lang === 'vi'
            ? 'Lịch sử Giao dịch & Chuyển nhượng Tuân thủ ERC-3643'
            : 'On-Chain Ledger & Compliant ERC-3643 Transfers'}
        </h1>
      </div>

      {loadError && (
        <div
          role="alert"
          className="p-4 rounded-2xl border border-rose-200 bg-rose-50 text-rose-800 text-xs sm:text-sm font-semibold flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            onClick={() => loadData()}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{lang === 'vi' ? 'Thử tải lại' : 'Retry'}</span>
          </button>
        </div>
      )}

      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm font-semibold flex items-start gap-2.5 break-all ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* P2P Compliant Transfer Box — visible to INVESTOR, OWNER, ADMIN only */}
      {canTransfer && (
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-brand-blue" />
            <span>
              {lang === 'vi'
                ? 'Chuyển nhượng Cổ phần Thứ cấp (Kiểm tra ONCHAINID tự động trên Smart Contract)'
                : 'Secondary P2P ERC-3643 Share Transfer'}
            </span>
          </h2>
        </div>

        <form onSubmit={handleTransfer} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
              {lang === 'vi' ? 'Token Phương tiện' : 'Vehicle Token'}
            </label>
            <select
              value={assetTokenId}
              onChange={(e) => setAssetTokenId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
            >
              {assets.map((a) => {
                const tk = a.tokens[0];
                const bal = myBalances[tk.id] || 0;
                return (
                  <option key={tk.id} value={tk.id}>
                    {tk.tokenSymbol} — {a.vehicleName} ({lang === 'vi' ? 'Đang có' : 'Owned'}: {bal.toLocaleString('vi-VN')} {lang === 'vi' ? 'CP' : 'shares'})
                  </option>
                );
              })}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
              {lang === 'vi' ? 'Email hoặc Địa chỉ Ví Người nhận' : 'Recipient Email or Wallet'}
            </label>
            <input
              type="text"
              required
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder={lang === 'vi' ? 'email hoặc 0x...' : 'email or 0x...'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
              {lang === 'vi' ? 'Số lượng Cổ phần' : 'Share Quantity'}{' '}
              {assetTokenId && (
                <span className="text-teal-700 normal-case font-semibold">
                  ({lang === 'vi' ? 'Khả dụng' : 'Avail'}: {(myBalances[assetTokenId] || 0).toLocaleString('vi-VN')})
                </span>
              )}
            </label>
            <input
              type="number"
              min="1"
              required
              value={shareAmount}
              onChange={(e) => setShareAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold tabular-nums"
            />
          </div>
          <button
            type="submit"
            disabled={!user || busy}
            className="py-2.5 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-xs font-extrabold uppercase tracking-wider transition flex items-center justify-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>
              {busy
                ? lang === 'vi'
                  ? 'Đang kiểm tra KYC...'
                  : 'Verifying KYC...'
                : lang === 'vi'
                ? 'Chuyển nhượng ERC-3643'
                : 'Transfer ERC-3643'}
            </span>
          </button>
        </form>
      </div>
      )}

      {/* Transactions Ledger Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm overflow-x-auto">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-600 mb-4">
          {lang === 'vi'
            ? `Sổ cái Giao dịch Token (${txs.length} giao dịch)`
            : `Blockchain Token Transaction History (${txs.length})`}
        </h3>
        {loading ? (
          <div className="h-40 animate-pulse bg-slate-50 rounded-2xl" />
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600 uppercase tracking-wider">
                <th className="py-3 pr-4">{lang === 'vi' ? 'Loại' : 'Type'}</th>
                <th className="py-3 pr-4">{lang === 'vi' ? 'Phương tiện' : 'Vehicle'}</th>
                <th className="py-3 pr-4">{lang === 'vi' ? 'Từ → Đến' : 'From → To'}</th>
                <th className="py-3 pr-4">{lang === 'vi' ? 'Số lượng' : 'Shares'}</th>
                <th className="py-3 pr-4">{lang === 'vi' ? 'Giá trị' : 'Value'}</th>
                <th className="py-3">{lang === 'vi' ? 'Mã Giao dịch Blockchain (tx_hash)' : 'Transaction Hash'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {txs.map((tx) => {
                const meta = TX_TYPE_META[tx.transactionType] || {
                  vi: tx.transactionType,
                  en: tx.transactionType,
                  cls: 'bg-slate-100 text-slate-800',
                };
                return (
                <tr key={tx.id}>
                  <td className="py-3 pr-4">
                    <span className={`px-2 py-0.5 rounded font-bold whitespace-nowrap ${meta.cls}`}>
                      {lang === 'vi' ? meta.vi : meta.en}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-bold text-slate-800">
                    {tx.assetToken?.asset?.assetCode}
                  </td>
                  <td className="py-3 pr-4 text-slate-600">
                    {tx.fromUser?.fullName || (lang === 'vi' ? 'Quỹ Phát hành / Vault' : 'Treasury / Vault')} → {tx.toUser?.fullName}
                  </td>
                  <td className="py-3 pr-4 font-bold tabular-nums">
                    {tx.tokenAmount.toLocaleString()} {tx.assetToken?.tokenSymbol}
                  </td>
                  <td className="py-3 pr-4 font-extrabold text-teal-700 tabular-nums">
                    {formatVnd(tx.totalValue)}
                  </td>
                  <td className="py-3 font-mono text-[11px] text-slate-500">
                    {tx.blockchainTxHash
                      ? `${tx.blockchainTxHash.slice(0, 14)}...${tx.blockchainTxHash.slice(-8)}`
                      : '-'}
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
