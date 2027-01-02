import React, { useEffect, useState, useCallback } from 'react';
import {
  ShieldCheck,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  FileBarChart2,
} from 'lucide-react';
import { apiClient } from '../lib/apiClient';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function ReportsAuditPage() {
  const { user } = useAuth();
  const { lang } = useLanguage();

  const [auditData, setAuditData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reportType, setReportType] = useState('asset_summary');
  const [segment, setSegment] = useState('ALL');
  const [exporting, setExporting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadAudit = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiClient('/api/v1/reports/audit', { signal });
      if (!signal?.aborted) {
        setAuditData(res);
        if (res?.allowedReportTypes?.length && !res.allowedReportTypes.includes(reportType)) {
          setReportType(res.allowedReportTypes[0]);
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError' && !signal?.aborted) {
        setError(
          err.message ||
            (lang === 'vi'
              ? 'Không thể tải dữ liệu báo cáo & kiểm toán. Vui lòng thử lại.'
              : 'Failed to load reports and audit data. Please try again.')
        );
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [lang, reportType]);

  useEffect(() => {
    const controller = new AbortController();
    loadAudit(controller.signal);
    return () => controller.abort();
  }, [loadAudit]);

  const handleExportReport = async () => {
    setFeedback(null);
    setExporting(true);
    try {
      const res = await apiClient('/api/v1/reports/generate', {
        method: 'POST',
        body: JSON.stringify({ report_type: reportType, segment }),
      });

      // Trigger instant CSV download in browser
      const rows = res.rows || [];
      if (rows.length > 0) {
        const headers = Object.keys(rows[0]);
        const csvLines = [
          headers.join(','),
          ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? '')).join(',')),
        ];
        const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `CarFlow_${reportType}_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }

      setFeedback({ type: 'success', text: res.message });
      await loadAudit();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-2">
            {lang === 'vi'
              ? 'Báo cáo Thống kê & Kiểm toán Đối chiếu Chuỗi khối'
              : 'Report Gallery & On-Chain Consistency Verifier'}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => loadAudit()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cf-btn-press"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{lang === 'vi' ? 'Đối chiếu lại On-chain' : 'Re-verify On-Chain State'}</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-2xl border border-rose-200 bg-rose-50 text-rose-800 text-xs sm:text-sm font-semibold flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => loadAudit()}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{lang === 'vi' ? 'Thử tải lại' : 'Retry'}</span>
          </button>
        </div>
      )}

      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm font-semibold flex items-start gap-2.5 ${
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

      {/* Report Export Builder */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <FileBarChart2 className="w-4 h-4 text-brand-blue" />
            <span>
              {lang === 'vi'
                ? 'Xuất báo cáo và lưu nhật ký'
                : 'Export Report & Save Log'}
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              {lang === 'vi' ? 'Loại Báo cáo' : 'Report Type'}
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
            >
              {(auditData?.allowedReportTypes || ['asset_summary']).includes('asset_summary') && (
                <option value="asset_summary">{lang === 'vi' ? 'Tổng hợp Tài sản Phương tiện' : 'Asset Summary'}</option>
              )}
              {(auditData?.allowedReportTypes || []).includes('transaction_summary') && (
                <option value="transaction_summary">{lang === 'vi' ? 'Tổng hợp Giao dịch Token' : 'Token Transactions'}</option>
              )}
              {(auditData?.allowedReportTypes || []).includes('operation_summary') && (
                <option value="operation_summary">{lang === 'vi' ? 'Tổng hợp Vận hành & Lợi nhuận' : 'Operations & Yield'}</option>
              )}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              {lang === 'vi' ? 'Điều kiện lọc Phân khúc' : 'Segment Filter'}
            </label>
            <select
              value={segment}
              onChange={(e) => setSegment(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
            >
              <option value="ALL">{lang === 'vi' ? 'Tất cả phân khúc' : 'All Segments'}</option>
              <option value="EV">{lang === 'vi' ? 'Xe điện' : 'EV'}</option>
              <option value="Luxury">{lang === 'vi' ? 'Hạng sang' : 'Luxury'}</option>
              <option value="Logistics">{lang === 'vi' ? 'Vận tải lạnh' : 'Logistics'}</option>
              <option value="Commercial">{lang === 'vi' ? 'Thương mại' : 'Commercial'}</option>
            </select>
          </div>

          <button
            type="button"
            disabled={!user || exporting}
            onClick={handleExportReport}
            className="py-2.5 px-4 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:opacity-40 text-white text-xs font-extrabold uppercase tracking-wider cf-btn-press flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>
              {exporting
                ? lang === 'vi'
                  ? 'Đang kết xuất...'
                  : 'Exporting...'
                : lang === 'vi'
                ? 'Tạo & Tải Báo cáo CSV'
                : 'Create & Download CSV Report'}
            </span>
          </button>
        </div>
      </div>

      {/* Live On-Chain vs Off-Chain State Verifier */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm overflow-x-auto">
        <h3 className="text-base font-extrabold text-slate-900 mb-1 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>
            {lang === 'vi'
              ? 'Đối chiếu Tính Toàn vẹn'
              : 'Off-Chain DB vs On-Chain Smart Contract Verification'}
          </span>
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          {lang === 'vi'
            ? 'Truy vấn trực tiếp số khung VIN & tổng cung để kiểm chứng'
            : 'Directly queries VIN & total supply for verification.'}
        </p>

        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-600 uppercase tracking-wider">
              <th className="py-3 pr-4">{lang === 'vi' ? 'Mã Xe' : 'Asset'}</th>
              <th className="py-3 pr-4">VIN (Off-chain / On-chain)</th>
              <th className="py-3 pr-4">{lang === 'vi' ? 'Tổng Cung ERC-3643' : 'Total Supply'}</th>
              <th className="py-3 pr-4">IPFS CID</th>
              <th className="py-3 text-right">{lang === 'vi' ? 'Kết quả Đối chiếu' : 'Verification'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(auditData?.verifications || []).map((v) => (
              <tr key={v.assetCode} className="cf-row-hover">
                <td className="py-3.5 pr-4 font-extrabold text-slate-900">{v.assetCode}</td>
                <td className="py-3.5 pr-4 font-mono text-[11px] text-slate-600">
                  {v.offchainVin} / <span className="text-teal-700">{v.onchainVin || '...'}</span>
                </td>
                <td className="py-3.5 pr-4 font-bold tabular-nums">
                  {v.offchainSupply.toLocaleString()} /{' '}
                  <span className="text-teal-700">{v.onchainSupply?.toLocaleString() || '...'}</span>
                </td>
                <td className="py-3.5 pr-4 font-mono text-[11px] text-slate-500">
                  {v.ipfsCid ? `${v.ipfsCid.slice(0, 18)}...` : '-'}
                </td>
                <td className="py-3.5 text-right">
                  <span
                    className={`px-2.5 py-1 rounded-full font-extrabold text-[11px] ${
                      v.synced
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {v.synced
                      ? lang === 'vi'
                        ? '✓ KHỚP 100% ON-CHAIN'
                        : '✓ 100% MATCHED'
                      : lang === 'vi'
                      ? 'ĐANG ĐỒNG BỘ'
                      : 'SYNCING'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Audit Logs & Report Logs — strictly ADMIN-only */}
      {auditData?.canViewAuditLogs && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm overflow-x-auto">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-600 mb-3">
            {lang === 'vi'
              ? `Nhật ký Kiểm toán Hệ thống (${auditData?.auditLogs?.length || 0} sự kiện gần nhất)`
              : `Immutable System Audit Trail (${auditData?.auditLogs?.length || 0} events)`}
          </h3>
          <div className="space-y-2">
            {(auditData?.auditLogs || []).slice(0, 12).map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 cf-card-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-extrabold text-navy-900 mr-2">{log.action}</span>
                  <span className="text-slate-600">{lang === 'vi' ? 'bởi' : 'by'} {log.actor?.fullName}</span>
                  {log.newValue && (
                    <div className="font-mono text-[11px] text-slate-600 truncate mt-0.5">
                      {log.newValue}
                    </div>
                  )}
                </div>
                <span className="text-[11px] text-slate-600 shrink-0">
                  {new Date(log.createdAt).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
