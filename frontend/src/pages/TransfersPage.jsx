import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Navigate, Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Download,
  Search,
  Copy,
  Check,
  Eye,
  ChevronLeft,
  ChevronRight,
  Receipt,
  TrendingUp,
  Coins,
} from 'lucide-react';
import { apiClient } from '../lib/apiClient';
import { formatVnd, formatVndCompact, toVnd } from '../lib/currency';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import TransactionReceiptModal from '../components/transfers/TransactionReceiptModal';
import TransferSharesModal from '../components/transfers/TransferSharesModal';

const PAGE_SIZE = 10;

const TX_TYPE_META = {
  buy: { vi: 'Mua cổ phần', en: 'Buy', cls: 'bg-teal-50 text-teal-900 border border-teal-200' },
  mint: { vi: 'Phát hành', en: 'Mint', cls: 'bg-emerald-50 text-emerald-900 border border-emerald-200' },
  transfer: { vi: 'Chuyển nhượng', en: 'Transfer', cls: 'bg-slate-100 text-slate-800 border border-slate-200' },
  sell: { vi: 'Bán cổ phần', en: 'Sell', cls: 'bg-amber-50 text-amber-900 border border-amber-200' },
  dividend_claim: {
    vi: 'Rút cổ tức',
    en: 'Dividend Claim',
    cls: 'bg-navy-900/10 text-navy-900 border border-navy-900/20',
  },
};

const STATUS_BADGE = {
  success: { vi: 'Thành công', en: 'Success', cls: 'bg-emerald-100 text-emerald-900' },
  pending: { vi: 'Đang xử lý', en: 'Pending', cls: 'bg-amber-100 text-amber-900' },
  failed: { vi: 'Thất bại', en: 'Failed', cls: 'bg-rose-100 text-rose-900' },
};

function formatCompactTime(iso, vi) {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleString(vi ? 'vi-VN' : 'en-US', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function ActorLabel({ actor, fallback, vi }) {
  if (!actor) return <span>{fallback}</span>;
  return (
    <span className="inline-flex items-center gap-1 flex-wrap">
      <span className={actor.isSelf ? 'font-bold text-slate-900' : 'text-slate-700'}>
        {actor.fullName}
      </span>
      {actor.isSelf && (
        <span className="px-1.5 py-0.5 rounded bg-teal-100 text-teal-900 text-[10px] font-extrabold leading-none">
          {vi ? 'Bạn' : 'You'}
        </span>
      )}
    </span>
  );
}

export default function TransfersPage() {
  const { user, authLoading } = useAuth();
  const { lang } = useLanguage();
  const vi = lang === 'vi';

  const [txs, setTxs] = useState([]);
  const [assets, setAssets] = useState([]);
  const [myBalances, setMyBalances] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [vehicleFilter, setVehicleFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const [selectedTx, setSelectedTx] = useState(null);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    if (!user) {
      setActiveTab('all');
    } else if (user.role === 'INVESTOR' || user.role === 'OWNER') {
      setActiveTab('mine');
    } else {
      setActiveTab('all');
    }
  }, [user?.id, user?.role]);

  const loadData = useCallback(
    async (signal) => {
      try {
        setLoading(true);
        setLoadError(null);
        const [txRes, mktRes] = await Promise.all([
          apiClient('/api/v1/marketplace/transactions', { signal }),
          apiClient('/api/v1/marketplace/assets', { signal }),
        ]);
        if (!signal?.aborted) {
          setTxs(txRes.transactions || []);
          setMyBalances(txRes.myBalances || {});
          setAssets((mktRes.assets || []).filter((a) => a.tokens?.[0]));
        }
      } catch (err) {
        if (err.name !== 'AbortError' && !signal?.aborted) {
          setLoadError(
            err.message ||
              (vi
                ? 'Không thể tải lịch sử giao dịch. Vui lòng thử lại.'
                : 'Failed to load transaction ledger. Please try again.')
          );
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [vi]
  );

  useEffect(() => {
    if (authLoading || user?.role === 'OPERATOR') return undefined;
    const controller = new AbortController();
    loadData(controller.signal);
    return () => controller.abort();
  }, [loadData, authLoading, user?.id, user?.role]);

  const myTxs = useMemo(() => {
    if (!user) return [];
    if (user.role === 'OWNER') return txs.filter((tx) => tx.isMine || tx.isOwnVehicle);
    return txs.filter((tx) => tx.isMine);
  }, [txs, user]);

  const tabTxs = user && activeTab === 'mine' ? myTxs : txs;

  const vehicleOptions = useMemo(() => {
    const map = new Map();
    for (const tx of txs) {
      const asset = tx.assetToken?.asset;
      if (asset?.assetCode && !map.has(asset.assetCode)) {
        map.set(asset.assetCode, asset.vehicleName || asset.assetCode);
      }
    }
    return Array.from(map.entries()).map(([code, name]) => ({ code, name }));
  }, [txs]);

  const filteredTxs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tabTxs.filter((tx) => {
      if (typeFilter !== 'ALL' && tx.transactionType !== typeFilter) return false;
      if (vehicleFilter !== 'ALL' && tx.assetToken?.asset?.assetCode !== vehicleFilter) return false;
      if (q) {
        const hay = [
          tx.blockchainTxHash || '',
          tx.assetToken?.asset?.assetCode || '',
          tx.assetToken?.asset?.vehicleName || '',
          tx.assetToken?.tokenSymbol || '',
          tx.fromUser?.fullName || '',
          tx.toUser?.fullName || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tabTxs, typeFilter, vehicleFilter, searchQuery]);

  useEffect(() => {
    setPage(1);
  }, [activeTab, typeFilter, vehicleFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredTxs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedTxs = filteredTxs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const kpis = useMemo(() => {
    const count = filteredTxs.length;
    const totalVolUsd = filteredTxs.reduce((s, tx) => s + (Number(tx.totalValue) || 0), 0);
    const dividendUsd = filteredTxs
      .filter((tx) => tx.transactionType === 'dividend_claim')
      .reduce((s, tx) => s + (Number(tx.totalValue) || 0), 0);
    const successCount = filteredTxs.filter((tx) => tx.transactionStatus !== 'failed').length;
    const successPct = count > 0 ? Math.round((successCount / count) * 100) : 100;
    return { count, totalVolUsd, dividendUsd, successPct };
  }, [filteredTxs]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || typeFilter !== 'ALL' || vehicleFilter !== 'ALL';

  const handleCopyHash = (e, id, hash) => {
    e.stopPropagation();
    if (!hash) return;
    navigator.clipboard?.writeText(hash).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
  };

  const handleExportCsv = () => {
    if (filteredTxs.length === 0) return;
    const headers = [
      'Thoi_gian',
      'Loai_giao_dich',
      'Ma_xe',
      'Ten_xe',
      'Tu',
      'Den',
      'So_luong_co_phan',
      'Ma_token',
      'Gia_tri_VND',
      'Trang_thai',
      'Tx_Hash',
    ];
    const rows = filteredTxs.map((tx) => {
      const meta = TX_TYPE_META[tx.transactionType];
      return [
        tx.createdAt ? new Date(tx.createdAt).toLocaleString('vi-VN') : '',
        meta ? meta.vi : tx.transactionType,
        tx.assetToken?.asset?.assetCode || '',
        tx.assetToken?.asset?.vehicleName || '',
        tx.fromUser?.fullName || 'Quỹ Phát hành / Vault',
        tx.toUser?.fullName || '',
        tx.tokenAmount,
        tx.assetToken?.tokenSymbol || '',
        toVnd(tx.totalValue),
        tx.transactionStatus || 'success',
        tx.blockchainTxHash || '',
      ];
    });
    const csv = [headers, ...rows]
      .map((line) => line.map((cell) => JSON.stringify(cell ?? '')).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CarFlow_GiaoDich_${activeTab}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (authLoading) {
    return <div className="h-64 rounded-3xl bg-white border border-slate-200 animate-pulse" />;
  }

  if (user?.role === 'OPERATOR') {
    return <Navigate to="/operations" replace />;
  }

  const canTransfer = Boolean(user && ['INVESTOR', 'OWNER', 'ADMIN'].includes(user.role));
  const subtitle = !user
    ? vi
      ? 'Sổ cái công khai đối chiếu giao dịch cổ phần trên chuỗi khối (đã ẩn danh địa chỉ ví người dùng).'
      : 'Public anonymized on-chain share transaction ledger.'
    : user.role === 'ADMIN'
    ? vi
      ? 'Theo dõi toàn bộ sổ cái giao dịch cổ phần, phân phối cổ tức và chuyển nhượng tuân thủ ERC-3643.'
      : 'Audit the complete on-chain share ledger, dividends, and ERC-3643 compliant transfers.'
    : user.role === 'OWNER'
    ? vi
      ? 'Theo dõi các giao dịch liên quan đến đội xe của bạn và toàn sàn.'
      : 'Track transactions for your fleet vehicles and the public marketplace ledger.'
    : vi
    ? 'Theo dõi giao dịch cổ phần, cổ tức đã nhận và thực hiện chuyển nhượng thứ cấp ERC-3643.'
    : 'Review your share purchases, dividend payouts, and compliant ERC-3643 transfers.';

  const mineLabel =
    user?.role === 'OWNER'
      ? vi
        ? 'Giao dịch xe & của tôi'
        : 'My Fleet & Activity'
      : vi
      ? 'Giao dịch của tôi'
      : 'My Transactions';

  return (
    <div className="space-y-6">
      {/* Header + Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {vi
              ? 'Lịch sử Giao dịch & Chuyển nhượng ERC-3643'
              : 'On-Chain Ledger & Compliant ERC-3643 Transfers'}
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={filteredTxs.length === 0}
            onClick={handleExportCsv}
            className="min-h-[44px] sm:min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-bold text-slate-800 cf-btn-press"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{vi ? 'Xuất CSV' : 'Export CSV'}</span>
          </button>

          {canTransfer && (
            <button
              type="button"
              onClick={() => setTransferModalOpen(true)}
              className="min-h-[44px] sm:min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-extrabold uppercase tracking-wider shadow-sm cf-btn-press"
            >
              <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
              <span>{vi ? 'Chuyển nhượng cổ phần' : 'Transfer Shares'}</span>
            </button>
          )}
        </div>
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
            <span>{vi ? 'Thử tải lại' : 'Retry'}</span>
          </button>
        </div>
      )}

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`p-4 rounded-2xl border text-xs sm:text-sm font-semibold flex items-start gap-2.5 break-all ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm cf-card-subtle">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-600">
            <span>{vi ? 'Tổng giao dịch' : 'Transactions'}</span>
            <Receipt className="w-4 h-4 text-teal-700" aria-hidden="true" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-2">
            {kpis.count.toLocaleString('vi-VN')}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm cf-card-subtle">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-600">
            <span>{vi ? 'Tổng khối lượng' : 'Total Volume'}</span>
            <TrendingUp className="w-4 h-4 text-teal-700" aria-hidden="true" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-2">
            {formatVndCompact(kpis.totalVolUsd, lang)}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm cf-card-subtle">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-600">
            <span>{vi ? 'Cổ tức đã chia' : 'Dividends Paid'}</span>
            <Coins className="w-4 h-4 text-emerald-700" aria-hidden="true" />
          </div>
          <div className="text-2xl font-extrabold text-teal-800 tabular-nums mt-2">
            {formatVndCompact(kpis.dividendUsd, lang)}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm cf-card-subtle">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-600">
            <span>{vi ? 'Xác thực On-chain' : 'On-Chain Rate'}</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 tabular-nums mt-2">
            {kpis.successPct}%
          </div>
        </div>
      </div>

      {/* Role-Aware Scope Tabs */}
      {user ? (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-1.5 inline-flex flex-wrap gap-1.5 shadow-sm">
          {(user.role === 'ADMIN'
            ? [
                { id: 'all', label: vi ? 'Sổ cái toàn sàn' : 'All Ledger', count: txs.length },
                { id: 'mine', label: mineLabel, count: myTxs.length },
              ]
            : [
                { id: 'mine', label: mineLabel, count: myTxs.length },
                { id: 'all', label: vi ? 'Sổ cái toàn sàn' : 'Public Ledger', count: txs.length },
              ]
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-extrabold transition-all duration-200 cf-btn-press inline-flex items-center gap-2 ${
                  active ? 'bg-navy-900 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                    active ? 'bg-white/15 text-teal-300' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 shadow-sm">
          <ShieldCheck className="w-4 h-4 text-teal-700" aria-hidden="true" />
          <span>{vi ? 'Sổ cái công khai (đã ẩn danh địa chỉ ví)' : 'Public Anonymized Ledger'}</span>
        </div>
      )}

      {/* Main Ledger Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm space-y-4">
        {/* Filter & Search Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label={vi ? 'Tìm kiếm giao dịch' : 'Search transactions'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                vi
                  ? 'Tìm mã tx_hash, mã xe, tên xe hoặc đối tác...'
                  : 'Search tx_hash, vehicle code, name, or actor...'
              }
              className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={vi ? 'Lọc theo loại giao dịch' : 'Filter by transaction type'}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-teal-600"
            >
              <option value="ALL">{vi ? 'Tất cả loại giao dịch' : 'All types'}</option>
              <option value="buy">{vi ? 'Mua cổ phần' : 'Buy'}</option>
              <option value="transfer">{vi ? 'Chuyển nhượng' : 'Transfer'}</option>
              <option value="dividend_claim">{vi ? 'Rút cổ tức' : 'Dividend Claim'}</option>
              <option value="mint">{vi ? 'Phát hành' : 'Mint'}</option>
              <option value="sell">{vi ? 'Bán cổ phần' : 'Sell'}</option>
            </select>

            <select
              aria-label={vi ? 'Lọc theo phương tiện' : 'Filter by vehicle'}
              value={vehicleFilter}
              onChange={(e) => setVehicleFilter(e.target.value)}
              className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-teal-600 max-w-[220px]"
            >
              <option value="ALL">{vi ? 'Tất cả phương tiện' : 'All vehicles'}</option>
              {vehicleOptions.map((v) => (
                <option key={v.code} value={v.code}>
                  {v.code} — {v.name}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setTypeFilter('ALL');
                  setVehicleFilter('ALL');
                }}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 cf-btn-press"
              >
                {vi ? 'Xóa lọc' : 'Reset'}
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="h-56 animate-pulse bg-slate-50 rounded-2xl" />
        ) : filteredTxs.length === 0 ? (
          <div className="py-12 px-4 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 space-y-2.5">
            <Receipt className="w-9 h-9 text-slate-500 mx-auto" aria-hidden="true" />
            <p className="text-sm font-extrabold text-slate-900">
              {hasActiveFilters
                ? vi
                  ? 'Không tìm thấy giao dịch khớp bộ lọc'
                  : 'No transactions match your filters'
                : activeTab === 'mine'
                ? vi
                  ? 'Bạn chưa có giao dịch nào'
                  : 'No personal transactions yet'
                : vi
                ? 'Chưa có giao dịch nào trên sổ cái'
                : 'No transactions recorded yet'}
            </p>
            <div className="flex justify-center gap-2 pt-1">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setTypeFilter('ALL');
                    setVehicleFilter('ALL');
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold"
                >
                  {vi ? 'Xóa bộ lọc' : 'Clear filters'}
                </button>
              ) : (
                activeTab === 'mine' && (
                  <Link
                    to="/marketplace"
                    className="min-h-[40px] inline-flex items-center px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold"
                  >
                    {vi ? 'Khám phá Sàn giao dịch xe' : 'Explore Marketplace'}
                  </Link>
                )
              )}
            </div>
          </div>
        ) : (
          <div key={`${activeTab}-${typeFilter}-${vehicleFilter}`} className="cf-tab-in">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600 uppercase tracking-wider">
                    <th className="py-3 pr-2 whitespace-nowrap">{vi ? 'Thời gian' : 'Time'}</th>
                    <th className="py-3 pr-2 whitespace-nowrap">{vi ? 'Loại' : 'Type'}</th>
                    <th className="py-3 pr-2">{vi ? 'Phương tiện' : 'Vehicle'}</th>
                    <th className="py-3 pr-2">{vi ? 'Từ → Đến' : 'From → To'}</th>
                    <th className="py-3 pr-2 text-right whitespace-nowrap">
                      {vi ? 'Số lượng' : 'Shares'}
                    </th>
                    <th className="py-3 pr-2 text-right whitespace-nowrap">
                      {vi ? 'Giá trị' : 'Value'}
                    </th>
                    <th className="py-3 pr-2 whitespace-nowrap">{vi ? 'Trạng thái' : 'Status'}</th>
                    <th className="py-3 text-right whitespace-nowrap">{vi ? 'Mã GD / Biên lai' : 'Hash / Receipt'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pagedTxs.map((tx) => {
                    const meta = TX_TYPE_META[tx.transactionType] || {
                      vi: tx.transactionType,
                      en: tx.transactionType,
                      cls: 'bg-slate-100 text-slate-800',
                    };
                    const st = STATUS_BADGE[tx.transactionStatus] || STATUS_BADGE.success;
                    const asset = tx.assetToken?.asset;
                    return (
                      <tr
                        key={tx.id}
                        onClick={() => setSelectedTx(tx)}
                        className="cf-row-hover cursor-pointer"
                      >
                        <td className="py-3 pr-2 text-slate-600 tabular-nums whitespace-nowrap text-[11px]">
                          {formatCompactTime(tx.createdAt, vi)}
                        </td>
                        <td className="py-3 pr-2 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded font-bold text-[11px] ${meta.cls}`}>
                            {vi ? meta.vi : meta.en}
                          </span>
                        </td>
                        <td className="py-3 pr-2">
                          {asset?.id ? (
                            <Link
                              to={`/marketplace/${asset.id}`}
                              onClick={(e) => e.stopPropagation()}
                              className="group block max-w-[165px]"
                            >
                              <div className="font-extrabold text-slate-900 group-hover:text-teal-700 transition">
                                {asset.assetCode}
                              </div>
                              <div className="text-[11px] text-slate-600 truncate">
                                {asset.vehicleName}
                              </div>
                            </Link>
                          ) : (
                            <span className="font-bold text-slate-800">
                              {asset?.assetCode || '-'}
                            </span>
                          )}
                        </td>
                        <td className="py-3 pr-2 max-w-[180px]">
                          <div className="flex flex-col gap-0.5 text-[11px] leading-tight">
                            <div className="truncate text-slate-600">
                              <ActorLabel
                                actor={tx.fromUser}
                                fallback={vi ? 'Quỹ Phát hành / Vault' : 'Treasury / Vault'}
                                vi={vi}
                              />
                            </div>
                            <div className="truncate">
                              <span className="text-slate-400 mr-1">→</span>
                              <ActorLabel actor={tx.toUser} fallback="-" vi={vi} />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-2 text-right font-bold tabular-nums whitespace-nowrap">
                          {tx.tokenAmount.toLocaleString('vi-VN')} {tx.assetToken?.tokenSymbol}
                        </td>
                        <td className="py-3 pr-2 text-right font-extrabold text-teal-800 tabular-nums whitespace-nowrap">
                          {formatVnd(tx.totalValue)}
                        </td>
                        <td className="py-3 pr-2 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${st.cls}`}>
                            {vi ? st.vi : st.en}
                          </span>
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {tx.blockchainTxHash && (
                              <button
                                type="button"
                                onClick={(e) => handleCopyHash(e, tx.id, tx.blockchainTxHash)}
                                title={tx.blockchainTxHash}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-50 border border-slate-200 hover:border-teal-600 font-mono text-[11px] text-slate-700 cf-btn-press"
                              >
                                <span>
                                  {tx.blockchainTxHash.slice(0, 6)}...{tx.blockchainTxHash.slice(-4)}
                                </span>
                                {copiedId === tx.id ? (
                                  <Check className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                                ) : (
                                  <Copy className="w-3 h-3 text-slate-500" aria-hidden="true" />
                                )}
                              </button>
                            )}
                            <button
                              type="button"
                              aria-label={vi ? 'Xem biên lai giao dịch' : 'View transaction receipt'}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedTx(tx);
                              }}
                              className="inline-flex items-center justify-center min-w-[30px] min-h-[30px] rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 cf-btn-press"
                            >
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
              {pagedTxs.map((tx) => {
                const meta = TX_TYPE_META[tx.transactionType] || {
                  vi: tx.transactionType,
                  en: tx.transactionType,
                  cls: 'bg-slate-100 text-slate-800',
                };
                const st = STATUS_BADGE[tx.transactionStatus] || STATUS_BADGE.success;
                const asset = tx.assetToken?.asset;
                return (
                  <div
                    key={tx.id}
                    className="rounded-2xl bg-slate-50 border border-slate-200/90 p-4 space-y-2.5 text-xs cf-card-subtle"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2 py-0.5 rounded font-bold ${meta.cls}`}>
                        {vi ? meta.vi : meta.en}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${st.cls}`}>
                        {vi ? st.vi : st.en}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-extrabold text-slate-900">
                          {asset?.assetCode || '-'}
                        </div>
                        <div className="text-[11px] text-slate-600 truncate">
                          {asset?.vehicleName}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-extrabold text-teal-800 tabular-nums">
                          {formatVnd(tx.totalValue)}
                        </div>
                        <div className="text-[11px] text-slate-600 tabular-nums">
                          {tx.tokenAmount.toLocaleString('vi-VN')} {tx.assetToken?.tokenSymbol}
                        </div>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-700 flex flex-wrap items-center gap-1">
                      <ActorLabel
                        actor={tx.fromUser}
                        fallback={vi ? 'Quỹ Phát hành / Vault' : 'Treasury / Vault'}
                        vi={vi}
                      />
                      <span>→</span>
                      <ActorLabel actor={tx.toUser} fallback="-" vi={vi} />
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/80 text-[11px] text-slate-600">
                      <span className="tabular-nums">{formatCompactTime(tx.createdAt, vi)}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedTx(tx)}
                        className="min-h-[38px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 font-bold"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{vi ? 'Xem biên lai' : 'Receipt'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
                <span className="tabular-nums">
                  {vi
                    ? `Hiển thị ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(
                        safePage * PAGE_SIZE,
                        filteredTxs.length
                      )} / ${filteredTxs.length} giao dịch`
                    : `Showing ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(
                        safePage * PAGE_SIZE,
                        filteredTxs.length
                      )} of ${filteredTxs.length}`}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 font-bold inline-flex items-center gap-1 cf-btn-press"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>{vi ? 'Trước' : 'Prev'}</span>
                  </button>
                  <span className="font-bold text-slate-800 tabular-nums px-2">
                    {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 font-bold inline-flex items-center gap-1 cf-btn-press"
                  >
                    <span>{vi ? 'Sau' : 'Next'}</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <TransactionReceiptModal
        tx={selectedTx}
        lang={lang}
        txTypeMeta={TX_TYPE_META}
        onClose={() => setSelectedTx(null)}
      />
      <TransferSharesModal
        open={transferModalOpen}
        lang={lang}
        assets={assets}
        myBalances={myBalances}
        onClose={() => setTransferModalOpen(false)}
        onSuccess={async (res) => {
          setFeedback({ type: 'success', text: `${res.message} · Tx: ${res.txHash}` });
          await loadData();
        }}
      />
    </div>
  );
}
