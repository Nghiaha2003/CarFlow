import React, { useEffect, useState, useCallback, useMemo, useDeferredValue, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ShieldCheck,
  MapPin,
  Users,
  TrendingUp,
  Search,
  AlertCircle,
  RefreshCw,
  Car,
} from 'lucide-react';
import { apiClient } from '../lib/apiClient';
import { formatVnd, formatVndCompact } from '../lib/currency';
import { useLanguage } from '../context/LanguageContext';

const SEGMENTS = ['ALL', 'EV', 'Luxury', 'Logistics', 'Commercial'];

const COPY = {
  vi: {
    title: 'Sàn giao dịch xe',
    subtitle: 'Xem chi tiết và mua cổ phần đầu tư',
    searchLabel: 'Tìm kiếm xe theo tên, mã tài sản hoặc biển số',
    searchPlaceholder: 'Lọc tên xe, mã xe, biển số...',
    segmentGroupAria: 'Lọc theo phân khúc xe',
    segments: {
      ALL: 'Tất cả',
      EV: 'Xe điện',
      Luxury: 'Hạng sang',
      Logistics: 'Vận tải lạnh',
      Commercial: 'Thương mại',
    },
    usageStatuses: {
      OPERATING: 'ĐANG KHAI THÁC',
      LEASED: 'ĐANG CHO THUÊ',
      MAINTENANCE: 'BẢO DƯỠNG',
      IDLE: 'SẴN SÀNG',
    },
    verifiedBadge: 'CHUẨN ERC-3643',
    aprUnit: 'APR/năm',
    valuation: 'ĐỊNH GIÁ',
    funding: 'TIẾN ĐỘ GÓP VỐN',
    utilization: 'KHAI THÁC',
    investors: 'NHÀ ĐẦU TƯ',
    sharesRemaining: (avail, price) =>
      `Còn ${avail.toLocaleString()} CP · ${formatVnd(price)}/CP`,
    soldOut: 'Đã bán hết cổ phần',
    cta: 'XEM CHI TIẾT & MUA CỔ PHẦN',
    ctaAria: (name) => `Xem chi tiết và mua cổ phần xe ${name}`,
    emptyTitle: 'Không tìm thấy phương tiện phù hợp bộ lọc',
    emptyHint: 'Thử xóa từ khóa hoặc chuyển về phân khúc Tất cả.',
    resetBtn: 'Xóa bộ lọc',
    errorTitle: 'Không thể tải danh sách xe trên Sàn giao dịch',
    retryBtn: 'Thử tải lại',
  },
  en: {
    title: 'Vehicle Marketplace',
    subtitle: 'View vehicle details and purchase investment shares',
    searchLabel: 'Filter vehicles by model, code, or license plate',
    searchPlaceholder: 'Filter model, code, plate...',
    segmentGroupAria: 'Filter by vehicle segment',
    segments: {
      ALL: 'All',
      EV: 'EV',
      Luxury: 'Luxury',
      Logistics: 'Logistics',
      Commercial: 'Commercial',
    },
    usageStatuses: {
      OPERATING: 'OPERATING',
      LEASED: 'LEASED',
      MAINTENANCE: 'MAINTENANCE',
      IDLE: 'AVAILABLE',
    },
    verifiedBadge: 'VERIFIED ERC-3643',
    aprUnit: 'APR',
    valuation: 'VALUATION',
    funding: 'FUNDING',
    utilization: 'UTILIZATION',
    investors: 'INVESTORS',
    sharesRemaining: (avail, price) =>
      `${avail.toLocaleString()} left · ${formatVnd(price)}/share`,
    soldOut: 'Fully subscribed',
    cta: 'VIEW DETAILS & INVEST',
    ctaAria: (name) => `View details and invest in ${name}`,
    emptyTitle: 'No matching vehicles found',
    emptyHint: 'Try clearing your search keyword or switching back to All segments.',
    resetBtn: 'Reset Filters',
    errorTitle: 'Failed to load Marketplace vehicles',
    retryBtn: 'Retry',
  },
};

export default function MarketplacePreviewPage() {
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.vi;

  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef(null);

  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [segment, setSegment] = useState('ALL');
  const [brokenImages, setBrokenImages] = useState({});

  const search = searchParams.get('q') || '';
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    if (searchParams.get('focus') === '1') {
      searchInputRef.current?.focus();
      const next = new URLSearchParams(searchParams);
      next.delete('focus');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const handleSearchChange = (val) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set('q', val);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const loadAssets = useCallback(
    async (signal) => {
      try {
        setLoading(true);
        setError(null);
        const res = await apiClient('/api/v1/marketplace/assets', { signal });
        if (!signal?.aborted) {
          setAssets(res?.assets || []);
        }
      } catch (err) {
        if (err.name !== 'AbortError' && !signal?.aborted) {
          setError(err.message || c.errorTitle);
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [c.errorTitle]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadAssets(controller.signal);
    return () => controller.abort();
  }, [loadAssets]);

  const filteredAssets = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return assets.filter((a) => {
      if (segment !== 'ALL' && a.vehicleSegment.toLowerCase() !== segment.toLowerCase()) {
        return false;
      }
      if (q) {
        const tk = a.tokens?.[0];
        const hay = `${a.vehicleName} ${a.assetCode} ${a.licensePlate} ${a.location} ${tk?.contractAddress || ''} ${tk?.tokenSymbol || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [assets, segment, deferredSearch]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="shrink-0">
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">{c.title}</h1>
          <p className="text-sm text-slate-600 mt-0.5 sm:whitespace-nowrap">{c.subtitle}</p>
        </div>

        {/* Search & Segment Filter Pills */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative w-full sm:w-64">
            <label htmlFor="marketplace-search-input" className="sr-only">
              {c.searchLabel}
            </label>
            <Search
              className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              id="marketplace-search-input"
              type="search"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={c.searchPlaceholder}
              className="w-full min-h-[44px] sm:min-h-[38px] pl-10 pr-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-medium text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-teal-600"
            />
          </div>

          <div
            role="group"
            aria-label={c.segmentGroupAria}
            className="flex flex-wrap gap-1.5 bg-white p-1 rounded-xl border border-slate-200"
          >
            {SEGMENTS.map((seg) => {
              const isSelected = segment === seg;
              return (
                <button
                  key={seg}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSegment(seg)}
                  className={`min-h-[44px] sm:min-h-[36px] min-w-[44px] whitespace-nowrap px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 cf-btn-press ${
                    isSelected
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {c.segments[seg] || seg}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {loading && assets.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-[440px] rounded-3xl bg-white border border-slate-200 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="max-w-xl mx-auto my-8 rounded-3xl bg-white border border-rose-200 p-8 text-center shadow-sm"
        >
          <AlertCircle className="w-10 h-10 text-rose-600 mx-auto mb-3" aria-hidden="true" />
          <h2 className="text-base font-extrabold text-slate-900 mb-1">{c.errorTitle}</h2>
          <p className="text-sm text-slate-600 mb-5">{error}</p>
          <button
            type="button"
            onClick={() => loadAssets()}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-extrabold uppercase tracking-wider transition"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>{c.retryBtn}</span>
          </button>
        </div>
      ) : filteredAssets.length === 0 ? (
        <div
          aria-live="polite"
          className="bg-white rounded-3xl border border-slate-200 p-12 text-center"
        >
          <p className="text-sm font-extrabold text-slate-900">{c.emptyTitle}</p>
          <p className="text-xs text-slate-600 mt-1">{c.emptyHint}</p>
          <button
            type="button"
            onClick={() => {
              setSegment('ALL');
              handleSearchChange('');
            }}
            className="mt-4 min-h-[44px] sm:min-h-[38px] px-5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition"
          >
            {c.resetBtn}
          </button>
        </div>
      ) : (
        <div key={segment} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 cf-tab-in">
          {filteredAssets.map((asset) => {
            const token = asset.tokens?.[0];
            const fundedPct =
              token && token.totalSupply > 0
                ? Math.min(
                    100,
                    Math.max(
                      0,
                      Math.round(
                        ((token.totalSupply - token.availableSupply) / token.totalSupply) * 100
                      )
                    )
                  )
                : 0;
            const investorCount = token?.investorCount ?? 0;
            const usageLabel = c.usageStatuses[asset.usageStatus] || asset.usageStatus;
            const imgFailed = Boolean(brokenImages[asset.id]);

            return (
              <article
                key={asset.id}
                className="group bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm cf-card-interactive flex flex-col"
              >
                <div className="relative h-52 bg-slate-100 overflow-hidden">
                  {asset.imageUrl && !imgFailed ? (
                    <img
                      src={asset.imageUrl}
                      alt={asset.vehicleName}
                      loading="lazy"
                      decoding="async"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [asset.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="w-full h-full bg-gradient-to-br from-slate-800 to-navy-950 flex flex-col items-center justify-center text-slate-300 gap-2"
                    >
                      <Car className="w-10 h-10 text-teal-400" />
                      <span className="text-xs font-bold tracking-wider uppercase">
                        {asset.assetCode}
                      </span>
                    </div>
                  )}

                  <div className="absolute top-3.5 left-3.5">
                    <span className="text-[11px] font-extrabold tracking-wider px-3 py-1 rounded-full uppercase bg-emerald-50/95 text-emerald-900 border border-emerald-300 shadow-sm">
                      {usageLabel}
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 rounded-2xl bg-navy-900/90 backdrop-blur-md px-4 py-2.5 text-white flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" aria-hidden="true" />
                      <div className="leading-tight">
                        <div className="text-[10px] font-bold tracking-wider text-slate-200 uppercase">
                          {c.verifiedBadge}
                        </div>
                        <div className="text-xs font-extrabold">{asset.assetCode}</div>
                      </div>
                    </div>
                    <div className="text-right leading-tight">
                      <div className="text-sm font-extrabold text-amber-300 tabular-nums">
                        {asset.targetApr}%
                      </div>
                      <div className="text-[10px] font-bold text-amber-200">{c.aprUnit}</div>
                    </div>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-base font-extrabold text-slate-900 leading-snug">
                        {asset.vehicleName}
                      </h2>
                      <div className="text-right shrink-0">
                        <div className="text-[10px] font-bold text-slate-600 uppercase">
                          {c.valuation}
                        </div>
                        <div className="text-sm font-extrabold text-slate-900 tabular-nums">
                          {formatVndCompact(asset.estimatedValue, lang)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden="true" />
                      <span>
                        {asset.location} · {asset.manufactureYear} · {asset.licensePlate}
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs font-bold mb-1.5 gap-2">
                        <span className="text-slate-600 tracking-wider uppercase">
                          {c.funding}
                        </span>
                        <span className="text-teal-800 tabular-nums">{fundedPct}%</span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label={`${c.funding} — ${asset.vehicleName}`}
                        aria-valuenow={fundedPct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden"
                      >
                        <div
                          className="h-full rounded-full bg-teal-700 transition-all duration-500 ease-out"
                          style={{ width: fundedPct > 0 ? `${Math.max(fundedPct, 4)}%` : '0%' }}
                        />
                      </div>
                      {token && (
                        <div className="mt-1.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                          {token.availableSupply > 0
                            ? c.sharesRemaining(token.availableSupply, token.unitPrice)
                            : c.soldOut}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4">
                      <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
                        <div className="flex items-center gap-1 text-[10px] font-bold text-slate-600 uppercase">
                          <TrendingUp className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{c.utilization}</span>
                        </div>
                        <div className="text-lg font-extrabold text-slate-900 mt-0.5 tabular-nums">
                          {asset.utilizationRate}%
                        </div>
                      </div>
                      <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
                        <div className="flex items-center gap-1 text-[10px] font-bold text-slate-600 uppercase">
                          <Users className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{c.investors}</span>
                        </div>
                        <div className="text-lg font-extrabold text-slate-900 mt-0.5 tabular-nums">
                          {Math.max(investorCount, 1)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <Link
                    to={`/marketplace/${asset.id}`}
                    aria-label={c.ctaAria(asset.vehicleName)}
                    className="w-full min-h-[44px] px-4 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-center text-xs font-extrabold tracking-wider uppercase cf-btn-press flex items-center justify-center"
                  >
                    {c.cta}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
