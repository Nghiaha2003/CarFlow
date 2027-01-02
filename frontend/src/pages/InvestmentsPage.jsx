import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap,
  PieChart,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Wallet,
} from 'lucide-react';
import { apiClient } from '../lib/apiClient';
import { formatVnd, formatVndCompact } from '../lib/currency';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const COPY = {
  vi: {
    signInTitle: 'Vui lòng đăng nhập',
    signInDesc: 'Hãy đăng nhập tài khoản Nhà đầu tư để xem danh mục cổ phần và rút cổ tức.',
    poolsTitle: 'Các Bể Khai thác Lợi tức Đội xe',
    poolNames: {
      EV: 'Bể Xe Điện Thương Mại',
      Luxury: 'Bể Xe Hạng Sang',
      Logistics: 'Bể Vận Tải Lạnh',
    },
    estYield: 'LỢI TỨC DỰ KIẾN',
    aprUnit: 'APR/năm',
    liquidity: 'QUY MÔ BỂ',
    vehicles: 'SỐ XE',
    openPool: 'XEM XE TRONG BỂ',
    positionsTitle: (n) => `Chi tiết cổ phần đang nắm giữ (${n})`,
    emptyPositions: 'Bạn chưa sở hữu cổ phần phương tiện nào. Hãy truy cập Sàn giao dịch xe để đầu tư!',
    ownedPrefix: 'Sở hữu:',
    sharesUnit: 'cổ phần',
    invested: 'ĐÃ ĐẦU TƯ',
    claimable: 'CHỜ RÚT',
    portfolioTitle: 'Danh mục của tôi',
    totalInvested: 'TỔNG VỐN ĐÃ ĐẦU TƯ',
    totalYield: 'Tổng cổ tức',
    claimedEarnings: 'Cổ tức đã rút',
    activePositions: 'Xe đang nắm giữ',
    vehiclesUnit: 'xe',
    claimableRewards: 'Cổ tức chờ rút (ERC-4626)',
    withdrawBtn: 'RÚT CỔ TỨC VỀ VÍ',
    withdrawingBtn: 'ĐANG RÚT CỔ TỨC...',
  },
  en: {
    signInTitle: 'Sign In Required',
    signInDesc: 'Please sign in with an Investor account to view positions and claim dividends.',
    poolsTitle: 'Featured Yield Pools',
    poolNames: {
      EV: 'EV Commercial Fleet Pool',
      Luxury: 'Luxury Executive Pool',
      Logistics: 'Cold-Chain Logistics Pool',
    },
    estYield: 'EST. YIELD',
    aprUnit: 'APR',
    liquidity: 'LIQUIDITY',
    vehicles: 'VEHICLES',
    openPool: 'OPEN POOL',
    positionsTitle: (n) => `Active Share Positions (${n})`,
    emptyPositions: 'No active positions yet. Visit the Vehicle Marketplace to invest!',
    ownedPrefix: 'Owned:',
    sharesUnit: 'shares',
    invested: 'INVESTED',
    claimable: 'CLAIMABLE',
    portfolioTitle: 'My Portfolio',
    totalInvested: 'TOTAL INVESTED',
    totalYield: 'Total Yield',
    claimedEarnings: 'Claimed earnings',
    activePositions: 'Active positions',
    vehiclesUnit: 'vehicles',
    claimableRewards: 'Claimable rewards (ERC-4626)',
    withdrawBtn: 'WITHDRAW EARNINGS',
    withdrawingBtn: 'CLAIMING FROM VAULT...',
  },
};

export default function InvestmentsPage() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.vi;

  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadPortfolio = useCallback(async (signal) => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const res = await apiClient('/api/v1/investments/portfolio', { signal });
      if (!signal?.aborted) {
        setPortfolio(res);
      }
    } catch (err) {
      if (err.name !== 'AbortError' && !signal?.aborted) {
        setFeedback({ type: 'error', text: err.message });
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    const controller = new AbortController();
    loadPortfolio(controller.signal);
    return () => controller.abort();
  }, [loadPortfolio]);

  const handleWithdrawEarnings = async () => {
    setFeedback(null);
    setClaiming(true);
    try {
      const res = await apiClient('/api/v1/investments/claim-yield', {
        method: 'POST',
      });
      setFeedback({
        type: 'success',
        text: `${res.message} · Tx: ${res.txHashes?.[0]?.slice(0, 18) || ''}...`,
      });
      await loadPortfolio();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setClaiming(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto my-12 bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-sm">
        <Wallet className="w-10 h-10 text-teal-600 mx-auto mb-3" />
        <h2 className="text-xl font-extrabold text-slate-900 mb-2">{c.signInTitle}</h2>
        <p className="text-sm text-slate-600">{c.signInDesc}</p>
      </div>
    );
  }

  if (loading && !portfolio) {
    return <div className="h-96 rounded-3xl bg-white border border-slate-200 animate-pulse" />;
  }

  const summary = portfolio?.summary || {
    totalInvestedUsd: 0,
    totalClaimedUsd: 0,
    totalClaimableUsd: 0,
    activePositions: 0,
  };
  const pools = portfolio?.pools || [];
  const positions = portfolio?.positions || [];

  const poolBarColors = ['bg-teal-600', 'bg-blue-600', 'bg-amber-500'];

  return (
    <div className="space-y-7">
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

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
        <div className="xl:col-span-8 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-5 h-5 text-amber-500" aria-hidden="true" />
              <h1 className="text-xl font-extrabold text-slate-900">{c.poolsTitle}</h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {pools.map((p, idx) => (
                <div
                  key={p.segment}
                  className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm cf-card-interactive flex flex-col justify-between space-y-5"
                >
                  <div>
                    <div className={`w-12 h-1.5 rounded-full ${poolBarColors[idx % 3]} mb-4`} />
                    <h2 className="text-base font-extrabold text-slate-900 leading-snug">
                      {c.poolNames[p.segment] || p.title}
                    </h2>
                    <div className="mt-4">
                      <div className="flex items-baseline justify-between gap-2 text-xs font-bold">
                        <span className="text-[10px] text-slate-600 uppercase">{c.estYield}</span>
                        <span className="text-teal-800 text-sm font-extrabold tabular-nums">
                          {p.avgApr}% {c.aprUnit}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-100 mt-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ease-out ${poolBarColors[idx % 3]}`}
                          style={{ width: `${Math.min(100, p.avgApr * 6)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs mb-3">
                      <div>
                        <div className="text-[10px] font-bold text-slate-600 uppercase">
                          {c.liquidity}
                        </div>
                        <div className="text-sm font-extrabold text-slate-900 tabular-nums">
                          {formatVndCompact(p.liquidity, lang)}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[10px] font-bold text-slate-600 uppercase">
                          {c.vehicles}
                        </div>
                        <div className="text-sm font-extrabold text-slate-900 tabular-nums">
                          {p.vehicleCount}
                        </div>
                      </div>
                    </div>
                    <Link
                      to="/marketplace"
                      className="group inline-flex items-center justify-center gap-1.5 w-full min-h-[44px] sm:min-h-[38px] py-2.5 px-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-[11px] font-extrabold uppercase tracking-wide whitespace-nowrap cf-btn-press"
                    >
                      <span>{c.openPool}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm">
            <h2 className="text-base font-extrabold text-slate-900 mb-4">
              {c.positionsTitle(positions.length)}
            </h2>
            {positions.length === 0 ? (
              <div className="p-6 text-center bg-slate-50 rounded-2xl text-xs text-slate-600">
                {c.emptyPositions}
              </div>
            ) : (
              <div className="space-y-3">
                {positions.map((pos) => (
                  <div
                    key={pos.holdingId}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 cf-card-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-extrabold px-2 py-0.5 rounded bg-navy-900 text-teal-300">
                          {pos.tokenSymbol}
                        </span>
                        <Link
                          to={`/marketplace/${pos.assetId}`}
                          className="text-sm font-extrabold text-slate-900 hover:text-brand-blue"
                        >
                          {pos.vehicleName}
                        </Link>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        {c.ownedPrefix} <strong>{pos.tokenBalance.toLocaleString()}</strong> /{' '}
                        {pos.totalSupply.toLocaleString()} {c.sharesUnit} ({pos.ownershipPct}%) · Vault ERC-4626:{' '}
                        <code className="font-mono text-[11px]">
                          {pos.vaultAddress?.slice(0, 10)}...
                        </code>
                      </p>
                    </div>

                    <div className="flex items-center gap-5 shrink-0">
                      <div className="text-right">
                        <div className="text-[10px] font-bold uppercase text-slate-600">
                          {c.invested}
                        </div>
                        <div className="text-sm font-extrabold text-slate-900 tabular-nums">
                          {formatVnd(pos.investedUsd)}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] font-bold uppercase text-teal-700">
                          {c.claimable}
                        </div>
                        <div className="text-sm font-extrabold text-teal-800 tabular-nums">
                          +{formatVnd(pos.claimableUsd)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="xl:col-span-4 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-sm space-y-6">
          <div className="flex items-center gap-2">
            <PieChart className="w-5 h-5 text-teal-600" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-slate-900">{c.portfolioTitle}</h2>
          </div>

          <div className="text-center py-2">
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-600">
              {c.totalInvested}
            </div>
            <div className="text-3xl font-black text-slate-900 mt-1 tabular-nums">
              {formatVndCompact(summary.totalInvestedUsd, lang)}
            </div>
            <div className="text-xs font-bold text-teal-700 mt-1.5 tabular-nums">
              ↗ +{formatVnd(summary.totalClaimedUsd + summary.totalClaimableUsd)} {c.totalYield}
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="px-4 py-3 rounded-xl bg-slate-50 flex items-center justify-between gap-2">
              <span className="text-slate-600 font-medium">{c.claimedEarnings}</span>
              <strong className="text-slate-900 font-extrabold tabular-nums">
                {formatVnd(summary.totalClaimedUsd)}
              </strong>
            </div>
            <div className="px-4 py-3 rounded-xl bg-slate-50 flex items-center justify-between gap-2">
              <span className="text-slate-600 font-medium">{c.activePositions}</span>
              <strong className="text-slate-900 font-extrabold tabular-nums">
                {summary.activePositions} {c.vehiclesUnit}
              </strong>
            </div>
            <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2">
              <span className="text-emerald-900 font-bold">{c.claimableRewards}</span>
              <strong className="text-emerald-800 font-extrabold text-sm tabular-nums whitespace-nowrap shrink-0">
                {formatVnd(summary.totalClaimableUsd)}
              </strong>
            </div>
          </div>

          <button
            type="button"
            disabled={claiming || summary.totalClaimableUsd <= 0}
            onClick={handleWithdrawEarnings}
            className="w-full min-h-[44px] py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-40 text-white text-xs font-extrabold uppercase tracking-widest cf-btn-press shadow-sm"
          >
            {claiming ? c.withdrawingBtn : c.withdrawBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
