import React, { useEffect, useState, useCallback } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ClipboardCheck,
  FileSpreadsheet,
  DollarSign,
  Gauge,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { apiClient } from '../lib/apiClient';
import { formatVnd, formatVndCompact } from '../lib/currency';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

const COPY = {
  vi: {
    chartTitle: 'Xu hướng Doanh thu & Hiệu suất Lợi tức',
    chartSub: 'Doanh thu khai thác đội xe theo tháng (VNĐ) và lợi tức quy đổi năm.',
    tabs: {
      revenue: 'DOANH THU',
      yieldPct: 'LỢI TỨC',
      utilizationPct: 'KHAI THÁC',
    },
    chartAria: 'Biểu đồ xu hướng 8 tháng của đội xe CarFlow RWA',
    selectedPrefix: 'Đang chọn',
    allocationTitle: 'Phân bổ Danh mục',
    allocationSub: 'Tỷ trọng giá trị theo phân khúc xe.',
    segments: {
      Luxury: 'Hạng sang',
      EV: 'Xe điện (EV)',
      Logistics: 'Vận tải lạnh',
      Commercial: 'Thương mại',
    },
    avgApr: 'APR TRUNG BÌNH',
    utilization: 'TỶ LỆ KHAI THÁC',
    complianceTitle: 'Hàng đợi Tuân thủ KYC',
    reviewLink: 'Duyệt →',
    pipelineTitle: 'Tiến trình Token hóa',
    ownerPipelineTitle: 'Tiến trình Token hóa (Xe của tôi)',
    mintLink: 'Đúc →',
    myVehiclesLink: 'Hồ sơ xe →',
    activityTitle: 'Hoạt động Gần đây',
    allLink: 'Tất cả →',
    errorTitle: 'Không thể tải dữ liệu Trung tâm Điều hành',
    retryBtn: 'Thử tải lại',
    emptyFeed: 'Chưa có dữ liệu phát sinh.',
    roles: {
      ADMIN: 'QUẢN TRỊ',
      OWNER: 'CHỦ XE',
      INVESTOR: 'NHÀ ĐẦU TƯ',
      OPERATOR: 'VẬN HÀNH',
    },
    kycStatuses: {
      VERIFIED: 'ĐÃ XÁC THỰC',
      PENDING: 'CHỜ DUYỆT',
      UNVERIFIED: 'CHƯA KYC',
    },
    assetStatuses: {
      TOKENIZED: 'ĐÃ TOKEN HÓA',
      PENDING_REVIEW: 'CHỜ DUYỆT',
      DRAFT: 'BẢN NHÁP',
      REJECTED: 'TỪ CHỐI',
    },
    txTypes: {
      dividend_claim: 'RÚT CỔ TỨC',
      buy: 'MUA CỔ PHẦN',
      mint: 'PHÁT HÀNH',
      transfer: 'CHUYỂN NHƯỢNG',
      sell: 'BÁN CỔ PHẦN',
    },
  },
  en: {
    chartTitle: 'Revenue and Yield Trend',
    chartSub: 'Monthly lease revenue (VNĐ) and implied annual yield.',
    tabs: {
      revenue: 'REVENUE',
      yieldPct: 'YIELD',
      utilizationPct: 'UTILIZATION',
    },
    chartAria: '8-month trend chart for CarFlow RWA fleet',
    selectedPrefix: 'Selected',
    allocationTitle: 'Portfolio Allocation',
    allocationSub: 'Vehicle segment exposure.',
    segments: {
      Luxury: 'Luxury',
      EV: 'EV',
      Logistics: 'Logistics',
      Commercial: 'Commercial',
    },
    avgApr: 'AVG APR',
    utilization: 'UTILIZATION',
    complianceTitle: 'Compliance Queue',
    reviewLink: 'Review →',
    pipelineTitle: 'Tokenization Pipeline',
    ownerPipelineTitle: 'My Vehicle Tokenization',
    mintLink: 'Mint →',
    myVehiclesLink: 'My Vehicles →',
    activityTitle: 'Recent Activity',
    allLink: 'All →',
    errorTitle: 'Failed to load Command Center analytics',
    retryBtn: 'Retry',
    emptyFeed: 'No records yet.',
    roles: {
      ADMIN: 'ADMIN',
      OWNER: 'OWNER',
      INVESTOR: 'INVESTOR',
      OPERATOR: 'OPERATOR',
    },
    kycStatuses: {
      VERIFIED: 'VERIFIED',
      PENDING: 'PENDING',
      UNVERIFIED: 'UNVERIFIED',
    },
    assetStatuses: {
      TOKENIZED: 'TOKENIZED',
      PENDING_REVIEW: 'PENDING',
      DRAFT: 'DRAFT',
      REJECTED: 'REJECTED',
    },
    txTypes: {
      dividend_claim: 'DIVIDEND CLAIM',
      buy: 'BUY',
      mint: 'MINT',
      transfer: 'TRANSFER',
      sell: 'SELL',
    },
  },
};

function formatMetricValue(metric, val, lang = 'vi') {
  if (val == null) return '-';
  if (metric === 'revenue') return formatVndCompact(val, lang);
  return `${val}%`;
}

export default function CommandCenterPage() {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const c = COPY[lang] || COPY.vi;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [metric, setMetric] = useState('revenue');
  const [selectedIdx, setSelectedIdx] = useState(null);

  const loadCommandCenter = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiClient('/api/v1/analytics/command-center', { signal });
      if (!signal?.aborted) {
        setData(res);
        if (res?.trendSeries?.length) {
          setSelectedIdx(res.trendSeries.length - 1);
        }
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
  }, [c.errorTitle]);

  useEffect(() => {
    if (user?.role === 'OPERATOR') return undefined;
    const controller = new AbortController();
    loadCommandCenter(controller.signal);
    return () => controller.abort();
  }, [loadCommandCenter, user?.id, user?.role]);

  if (user?.role === 'OPERATOR') {
    return <Navigate to="/operations" replace />;
  }

  if ((loading && !data) || (!data && !error)) {
    return <div className="h-[520px] rounded-3xl bg-white border border-slate-200 animate-pulse" />;
  }

  if (error) {
    return (
      <div
        role="alert"
        className="max-w-xl mx-auto my-12 rounded-3xl bg-white border border-rose-200 p-8 text-center shadow-sm"
      >
        <AlertCircle className="w-10 h-10 text-rose-600 mx-auto mb-3" aria-hidden="true" />
        <h1 className="text-lg font-extrabold text-slate-900 mb-1">{c.errorTitle}</h1>
        <p className="text-sm text-slate-600 mb-5">{error}</p>
        <button
          type="button"
          onClick={() => loadCommandCenter()}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-extrabold uppercase tracking-wider transition"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>{c.retryBtn}</span>
        </button>
      </div>
    );
  }

  const series = data.trendSeries || [];
  const allocation = data.allocation || [];
  const kpis = data.kpis || { avgApr: 0, avgUtilization: 0 };

  const width = 640;
  const height = 240;
  const padX = 64;
  const padY = 28;
  const values = series.map((d) => d[metric] || 0);
  const maxVal =
    metric === 'utilizationPct'
      ? 100
      : Math.max(...values, 1) * 1.1;

  const points = series.map((d, i) => {
    const x = padX + (i * (width - padX - 24)) / Math.max(series.length - 1, 1);
    const clampedVal = Math.min(d[metric] || 0, maxVal);
    const y = height - padY - (clampedVal / maxVal) * (height - padY * 2);
    const monthMapVi = {
      Jan: 'Th1',
      Feb: 'Th2',
      Mar: 'Th3',
      Apr: 'Th4',
      May: 'Th5',
      Jun: 'Th6',
      Jul: 'Th7',
      Aug: 'Th8',
    };
    const monthLabel = lang === 'vi' ? d.monthVi || monthMapVi[d.month] || d.month : d.month;
    return { x, y, label: monthLabel, val: d[metric] };
  });

  const activeIdx =
    selectedIdx != null && points[selectedIdx] ? selectedIdx : Math.max(points.length - 1, 0);
  const activePoint = points[activeIdx] || null;

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height - padY} L ${points[0].x.toFixed(1)} ${height - padY} Z`
      : '';

  const viewerRole = data.viewerRole || user?.role || 'GUEST';
  const isAdmin = viewerRole === 'ADMIN';
  const isOwner = viewerRole === 'OWNER';
  const showCompliance = data.visibility ? data.visibility.showComplianceQueue : isAdmin;
  const showPipeline = data.visibility
    ? data.visibility.showTokenizationPipeline
    : isAdmin || isOwner;
  const showActivity = data.visibility ? data.visibility.showRecentActivity : true;

  const visibleCount = [showCompliance, showPipeline, showActivity].filter(Boolean).length;
  const bottomGridCols =
    visibleCount >= 3
      ? 'grid-cols-1 md:grid-cols-3'
      : visibleCount === 2
        ? 'grid-cols-1 md:grid-cols-2'
        : 'grid-cols-1';

  return (
    <div className="space-y-6">
      {/* Top Row matching Figure 5.20 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Revenue and Yield Trend Card */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-sm flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">{c.chartTitle}</h1>
              <p className="text-xs text-slate-600 mt-0.5">{c.chartSub}</p>
              {activePoint && (
                <div
                  aria-live="polite"
                  className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-teal-50 border border-teal-200 text-xs font-bold text-teal-900 tabular-nums"
                >
                  <span>
                    {c.selectedPrefix}: {activePoint.label}
                  </span>
                  <span>·</span>
                  <strong className="text-sm font-extrabold text-teal-800">
                    {formatMetricValue(metric, activePoint.val, lang)}
                  </strong>
                </div>
              )}
            </div>

            <div
              role="group"
              aria-label={c.chartTitle}
              className="inline-flex bg-slate-100 p-1 rounded-xl gap-1 self-start"
            >
              {['revenue', 'yieldPct', 'utilizationPct'].map((key) => {
                const isSelected = metric === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setMetric(key)}
                    className={`min-h-[44px] sm:min-h-[36px] whitespace-nowrap px-3.5 py-1.5 rounded-lg text-[11px] font-extrabold tracking-wider transition-all duration-200 cf-btn-press focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700 ${
                      isSelected
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {c.tabs[key]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="w-full overflow-x-auto pb-1">
            <svg
              key={metric}
              role="img"
              aria-label={`${c.chartAria} — ${c.tabs[metric]}`}
              viewBox={`0 0 ${width} ${height}`}
              className="w-full min-w-[520px] h-64 cf-tab-in"
            >
              <title>{`${c.chartTitle} (${c.tabs[metric]})`}</title>
              <defs>
                <linearGradient id="carflowArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0D9488" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#0D9488" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                const y = height - padY - ratio * (height - padY * 2);
                const tickVal = maxVal * ratio;
                const formatted =
                  metric === 'revenue'
                    ? formatVndCompact(tickVal, lang).replace(' VNĐ', '')
                    : `${Math.round(tickVal)}%`;
                return (
                  <g key={idx}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={width - 16}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                    <text x={6} y={y + 4} className="fill-slate-600 text-[11px] font-semibold">
                      {formatted}
                    </text>
                  </g>
                );
              })}

              {areaPath && <path d={areaPath} fill="url(#carflowArea)" />}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {points.map((p, i) => {
                const isPointActive = i === activeIdx;
                const pointDesc = `${p.label}: ${formatMetricValue(metric, p.val, lang)}`;
                return (
                  <g key={p.label}>
                    {isPointActive && (
                      <line
                        x1={p.x}
                        y1={padY}
                        x2={p.x}
                        y2={height - padY}
                        stroke="#0D9488"
                        strokeDasharray="3 3"
                        strokeWidth="1.5"
                      />
                    )}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isPointActive ? '6.5' : '4.5'}
                      tabIndex={0}
                      role="button"
                      aria-label={pointDesc}
                      onMouseEnter={() => setSelectedIdx(i)}
                      onFocus={() => setSelectedIdx(i)}
                      onClick={() => setSelectedIdx(i)}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowLeft' && i > 0) setSelectedIdx(i - 1);
                        if (e.key === 'ArrowRight' && i < points.length - 1) setSelectedIdx(i + 1);
                      }}
                      fill={isPointActive ? '#112240' : '#0F766E'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      className="cursor-pointer focus:outline-none transition-all duration-150"
                    >
                      <title>{pointDesc}</title>
                    </circle>
                    <text
                      x={p.x}
                      y={height - 6}
                      textAnchor="middle"
                      className={`text-[11px] ${
                        isPointActive ? 'fill-slate-900 font-extrabold' : 'fill-slate-600 font-semibold'
                      }`}
                    >
                      {p.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Accessible Data Table Fallback for Screen Readers */}
            <table className="sr-only">
              <caption>{`${c.chartTitle} (${c.tabs[metric]})`}</caption>
              <thead>
                <tr>
                  <th scope="col">{lang === 'vi' ? 'Tháng' : 'Month'}</th>
                  <th scope="col">{c.tabs[metric]}</th>
                </tr>
              </thead>
              <tbody>
                {points.map((p) => (
                  <tr key={p.label}>
                    <td>{p.label}</td>
                    <td>{formatMetricValue(metric, p.val, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Portfolio Allocation Card matching Figure 5.20 */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-sm flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">{c.allocationTitle}</h2>
                <p className="text-xs text-slate-600">{c.allocationSub}</p>
              </div>
              <Gauge className="w-5 h-5 text-teal-600 shrink-0" aria-hidden="true" />
            </div>

            <div className="space-y-4 mt-6">
              {allocation.map((item) => {
                const segLabel = c.segments[item.segment] || item.segment;
                const barWidth =
                  item.valueUsd > 0 ? `${Math.max(item.percentage, 6)}%` : '0%';
                return (
                  <div key={item.segment} className="flex items-center gap-3 text-xs">
                    <span className="w-24 text-right font-semibold text-slate-700 truncate">
                      {segLabel}
                    </span>
                    <div
                      role="progressbar"
                      aria-label={segLabel}
                      aria-valuenow={item.percentage}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="flex-1 h-5 rounded-lg bg-slate-100 overflow-hidden"
                    >
                      <div
                        className="h-full rounded-lg bg-amber-500 transition-all duration-500 ease-out"
                        style={{ width: barWidth }}
                      />
                    </div>
                    <span className="w-10 font-bold text-slate-800 tabular-nums text-right">
                      {item.percentage}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 cf-card-subtle">
              <div className="text-[10px] font-bold uppercase text-slate-600">{c.avgApr}</div>
              <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">
                {kpis.avgApr}%
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 cf-card-subtle">
              <div className="text-[10px] font-bold uppercase text-teal-800">{c.utilization}</div>
              <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">
                {kpis.avgUtilization}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Operational Feeds scoped by RBAC role */}
      {visibleCount > 0 && (
        <div className={`grid ${bottomGridCols} gap-6`}>
          {/* 1. Compliance Queue — ADMIN only */}
          {showCompliance && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
                  <span>{c.complianceTitle}</span>
                </h2>
                <Link
                  to="/admin"
                  className="inline-flex items-center whitespace-nowrap shrink-0 min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-xs font-bold text-teal-900 cf-btn-press"
                >
                  {c.reviewLink}
                </Link>
              </div>
              {(data.complianceQueue || []).length === 0 ? (
                <p className="text-xs text-slate-600 py-4 text-center">{c.emptyFeed}</p>
              ) : (
                (data.complianceQueue || []).map((u) => (
                  <div
                    key={u.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-teal-500/30 transition-colors duration-150 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 truncate">{u.fullName}</div>
                      <div className="text-[10px] font-semibold text-slate-600 uppercase">
                        {c.roles[u.role] || u.role}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        u.kycStatus === 'VERIFIED'
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {c.kycStatuses[u.kycStatus] || u.kycStatus}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 2. Tokenization Pipeline — ADMIN (all + Mint -> /admin) & OWNER (own vehicles + My Vehicles -> /my-vehicles) */}
          {showPipeline && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                  <span>{isOwner ? c.ownerPipelineTitle : c.pipelineTitle}</span>
                </h2>
                <Link
                  to={isAdmin ? '/admin' : '/my-vehicles'}
                  className="inline-flex items-center whitespace-nowrap shrink-0 min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-xs font-bold text-teal-900 cf-btn-press"
                >
                  {isAdmin ? c.mintLink : c.myVehiclesLink}
                </Link>
              </div>
              {(data.tokenizationPipeline || []).length === 0 ? (
                <p className="text-xs text-slate-600 py-4 text-center">{c.emptyFeed}</p>
              ) : (
                (data.tokenizationPipeline || []).map((a) => (
                  <div
                    key={a.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-teal-500/30 transition-colors duration-150 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-bold text-slate-900 truncate" title={a.vehicleName}>
                        {a.vehicleName}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-600">{a.assetCode}</div>
                      {a.status === 'REJECTED' && a.rejectionReason && (
                        <div
                          className="text-[11px] font-semibold text-rose-700 truncate mt-0.5"
                          title={a.rejectionReason}
                        >
                          {lang === 'vi' ? 'Lý do' : 'Reason'}: {a.rejectionReason}
                        </div>
                      )}
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        a.status === 'TOKENIZED'
                          ? 'bg-teal-100 text-teal-900'
                          : a.status === 'REJECTED'
                          ? 'bg-rose-100 text-rose-900'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {c.assetStatuses[a.status] || a.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 3. Recent Activity — On-chain ledger visible to ADMIN (full names) and OWNER / INVESTOR / Guest (short wallet / masked tag + txHash) */}
          {showActivity && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-brand-blue shrink-0" aria-hidden="true" />
                  <span>{c.activityTitle}</span>
                </h2>
                <Link
                  to="/transfers"
                  className="inline-flex items-center whitespace-nowrap shrink-0 min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-xs font-bold text-teal-900 cf-btn-press"
                >
                  {c.allLink}
                </Link>
              </div>
              {(data.recentActivity || []).length === 0 ? (
                <p className="text-xs text-slate-600 py-4 text-center">{c.emptyFeed}</p>
              ) : (
                (data.recentActivity || []).slice(0, 5).map((act) => (
                  <div
                    key={act.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-teal-500/30 transition-colors duration-150 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-bold text-slate-900 truncate" title={act.vehicleName}>
                        {act.vehicleName}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-600 truncate">
                        <span className="uppercase">{c.txTypes[act.type] || act.type}</span>
                        {' · '}
                        <span className="tabular-nums">{act.actor}</span>
                        {act.txHash && (
                          <span className="hidden sm:inline text-slate-600 tabular-nums">
                            {` · Tx ${act.txHash.slice(0, 6)}...${act.txHash.slice(-4)}`}
                          </span>
                        )}
                      </div>
                    </div>
                    <strong className="text-teal-800 font-extrabold tabular-nums shrink-0">
                      {formatVnd(act.valueUsd)}
                    </strong>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
