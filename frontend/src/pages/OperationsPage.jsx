import React, { useEffect, useState, useCallback } from 'react';
import { Wrench, PlusCircle, CheckCircle2, AlertCircle, Gauge, RefreshCw } from 'lucide-react';
import { apiClient } from '../lib/apiClient';
import { formatVnd, formatVndCompact, vndToUsd } from '../lib/currency';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function OperationsPage() {
  const { user } = useAuth();
  const { lang } = useLanguage();

  const [records, setRecords] = useState([]);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [assetId, setAssetId] = useState('');
  const [operationStatus, setOperationStatus] = useState('COMPLETED_SHIFT');
  const [mileage, setMileage] = useState('315');
  const [revenue, setRevenue] = useState('8500000');
  const [cost, setCost] = useState('1375000');
  const [note, setNote] = useState('Khai thác ca ngày hợp đồng đưa đón chuyên gia + phí sạc trạm 150kW.');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [incidentAssetId, setIncidentAssetId] = useState('');
  const [incidentType, setIncidentType] = useState('SỰ CỐ');
  const [incidentNote, setIncidentNote] = useState('');
  const [submittingIncident, setSubmittingIncident] = useState(false);

  const loadRecords = useCallback(async (signal) => {
    try {
      setLoading(true);
      setLoadError(null);
      const res = await apiClient('/api/v1/operation/records', { signal });
      if (!signal?.aborted) {
        setRecords(res.records || []);
        setAssets(res.assets || []);
        const firstTokenized = (res.assets || []).find((a) => a.tokenizationStatus === 'TOKENIZED');
        if (firstTokenized) {
          setAssetId((prev) => prev || firstTokenized.id);
          setIncidentAssetId((prev) => prev || firstTokenized.id);
        } else if (res.assets?.[0]) {
          setAssetId((prev) => prev || res.assets[0].id);
          setIncidentAssetId((prev) => prev || res.assets[0].id);
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError' && !signal?.aborted) {
        setLoadError(
          err.message ||
            (lang === 'vi'
              ? 'Không thể tải dữ liệu vận hành đội xe. Vui lòng thử lại.'
              : 'Failed to load fleet operations. Please try again.')
        );
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    const controller = new AbortController();
    loadRecords(controller.signal);
    return () => controller.abort();
  }, [loadRecords]);

  const canLogOps = user && ['OPERATOR', 'ADMIN', 'OWNER'].includes(user.role);
  const previewNet = Number(revenue || 0) - Number(cost || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await apiClient('/api/v1/operation/records', {
        method: 'POST',
        body: JSON.stringify({
          asset_id: assetId,
          operation_status: operationStatus,
          mileage: Number(mileage),
          revenue: vndToUsd(revenue),
          cost: vndToUsd(cost),
          note,
        }),
      });
      setFeedback({
        type: 'success',
        text: `${res.message}${
          res.data?.vault_tx_hash ? ` · Vault Tx: ${res.data.vault_tx_hash.slice(0, 18)}...` : ''
        }`,
      });
      await loadRecords();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleIncidentSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setSubmittingIncident(true);
    try {
      const res = await apiClient('/api/v1/operation/records', {
        method: 'POST',
        body: JSON.stringify({
          asset_id: incidentAssetId,
          operation_status: 'MAINTENANCE',
          mileage: 0,
          revenue: 0,
          cost: 0,
          note: `[${incidentType}] ${incidentNote}`,
        }),
      });
      setFeedback({ type: 'success', text: res.message });
      setIncidentNote('');
      await loadRecords();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmittingIncident(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-2">
            {lang === 'vi'
              ? 'Nhật ký Vận hành Đội xe & Phân phối Dòng tiền Thực tế'
              : 'Fleet Operations & Live ERC-4626 Revenue Sync'}
          </h1>
          {user?.role === 'OPERATOR' && assets.length === 0 && !loading && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mt-2 inline-block font-semibold">
              {lang === 'vi'
                ? 'Hiện bạn chưa được Admin phân công phương tiện nào để ghi nhận ca vận hành.'
                : 'No vehicles are currently assigned to your operator account.'}
            </p>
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
            onClick={() => loadRecords()}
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 5 Cols: Log Operation Shift Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4 h-fit"
        >
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-teal-600" />
            <span>
              {lang === 'vi'
                ? 'Khai báo Ca Vận hành Hàng ngày'
                : 'Record Daily Operation Shift'}
            </span>
          </h2>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              {lang === 'vi' ? 'Phương tiện khai thác' : 'Vehicle'}
            </label>
            <select
              value={assetId}
              onChange={(e) => setAssetId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
            >
              {assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.assetCode} — {a.vehicleName} ({a.tokenizationStatus})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                {lang === 'vi' ? 'Quãng đường ca (km) *' : 'Shift Mileage (km) *'}
              </label>
              <input
                type="number"
                required
                min="1"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                {lang === 'vi' ? 'Trạng thái ca' : 'Shift Status'}
              </label>
              <select
                value={operationStatus}
                onChange={(e) => setOperationStatus(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
              >
                <option value="COMPLETED_SHIFT">{lang === 'vi' ? 'Hoàn tất ca chạy' : 'Completed Shift'}</option>
                <option value="CHARGING">{lang === 'vi' ? 'Sạc pin / Tiếp nhiên liệu' : 'Charging / Refueling'}</option>
                <option value="MAINTENANCE">{lang === 'vi' ? 'Bảo dưỡng định kỳ' : 'Routine Maintenance'}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                {lang === 'vi' ? 'Doanh thu cuốc xe (VNĐ) *' : 'Gross Revenue (VNĐ) *'}
              </label>
              <input
                type="number"
                step="10000"
                required
                min="0"
                value={revenue}
                onChange={(e) => setRevenue(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-emerald-700 tabular-nums"
              />
              <span className="block text-[10px] text-slate-600 mt-1 tabular-nums">
                {Number(revenue || 0).toLocaleString('vi-VN')} VNĐ
              </span>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                {lang === 'vi' ? 'Chi phí sạc / cầu đường (VNĐ) *' : 'Operating Cost (VNĐ) *'}
              </label>
              <input
                type="number"
                step="10000"
                required
                min="0"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-rose-700 tabular-nums"
              />
              <span className="block text-[10px] text-slate-600 mt-1 tabular-nums">
                {Number(cost || 0).toLocaleString('vi-VN')} VNĐ
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-between text-xs">
            <span className="font-bold text-teal-900">
              {lang === 'vi'
                ? 'Lợi nhuận ròng tự động nạp vào DividendVault:'
                : 'Net Yield auto-deposited to ERC-4626 Vault:'}
            </span>
            <strong className="text-sm font-extrabold text-teal-800 tabular-nums">
              {Math.round(previewNet).toLocaleString('vi-VN')} VNĐ
            </strong>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              {lang === 'vi' ? 'Ghi chú vận hành' : 'Notes'}
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={!canLogOps || submitting}
            className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-40 text-white text-xs font-extrabold uppercase tracking-wider cf-btn-press"
          >
            {submitting
              ? lang === 'vi'
                ? 'Đang đồng bộ & nạp ERC-4626 Vault...'
                : 'Syncing Record & ERC-4626 Vault...'
              : lang === 'vi'
              ? 'Lưu Nhật ký & Nạp Lợi nhuận vào Vault'
              : 'Save Log & Deposit Revenue to Vault'}
          </button>
        </form>

        {/* Right 7 Cols: Operation Records Feed */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-brand-blue" />
            <span>
              {lang === 'vi'
                ? `Lịch sử Vận hành Thực tế (${records.length} bản ghi)`
                : `Operational Shift Logs (${records.length})`}
            </span>
          </h3>

          {loading ? (
            <div className="h-48 rounded-2xl bg-slate-50 animate-pulse" />
          ) : (
            <div className="space-y-3">
              {records.map((rec) => (
                <div
                  key={rec.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 cf-card-subtle space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold px-2 py-0.5 rounded bg-navy-900 text-teal-300">
                        {rec.asset?.assetCode}
                      </span>
                      <span className="text-sm font-bold text-slate-900">
                        {rec.asset?.vehicleName}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {new Date(rec.recordedAt).toLocaleString('vi-VN')}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs pt-1">
                    <div className="p-2 rounded-xl bg-white border border-slate-200/70 flex items-center gap-1.5">
                      <Gauge className="w-3.5 h-3.5 text-slate-600" />
                      <span className="font-bold tabular-nums">{rec.mileage} km</span>
                    </div>
                    <div className="p-2 rounded-xl bg-white border border-slate-200/70">
                      <span className="text-slate-600">Doanh thu: </span>
                      <strong className="text-slate-900 tabular-nums">{formatVndCompact(rec.revenue, lang)}</strong>
                    </div>
                    <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200/80">
                      <span className="text-emerald-900">Ròng: </span>
                      <strong className="text-emerald-800 tabular-nums">
                        +{formatVndCompact(rec.netProfit, lang)}
                      </strong>
                    </div>
                  </div>

                  {rec.note && <p className="text-xs text-slate-600">{rec.note}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <form
        onSubmit={handleIncidentSubmit}
        className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4"
      >
        <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600" />
          <span>{lang === 'vi' ? 'Báo cáo Sự cố / Yêu cầu Bảo dưỡng' : 'Report Incident / Maintenance Request'}</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              {lang === 'vi' ? 'Phương tiện' : 'Vehicle'}
            </label>
            <select
              value={incidentAssetId}
              onChange={(e) => setIncidentAssetId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
            >
              {assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.assetCode} — {a.vehicleName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              {lang === 'vi' ? 'Loại báo cáo' : 'Report Type'}
            </label>
            <select
              value={incidentType}
              onChange={(e) => setIncidentType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
            >
              <option value="SỰ CỐ">{lang === 'vi' ? 'Sự cố kỹ thuật' : 'Technical Incident'}</option>
              <option value="BẢO DƯỠNG">{lang === 'vi' ? 'Yêu cầu bảo dưỡng' : 'Maintenance Request'}</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
            {lang === 'vi' ? 'Mô tả chi tiết' : 'Description'}
          </label>
          <textarea
            rows={3}
            required
            value={incidentNote}
            onChange={(e) => setIncidentNote(e.target.value)}
            placeholder={
              lang === 'vi'
                ? 'Mô tả sự cố, hư hỏng hoặc hạng mục cần bảo dưỡng...'
                : 'Describe the fault or maintenance item...'
            }
            className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
          />
        </div>
        <button
          type="submit"
          disabled={!canLogOps || submittingIncident}
          className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white text-xs font-extrabold uppercase tracking-wider cf-btn-press"
        >
          {submittingIncident
            ? lang === 'vi'
              ? 'Đang gửi...'
              : 'Sending...'
            : lang === 'vi'
            ? 'Gửi Báo cáo'
            : 'Submit Report'}
        </button>
      </form>
    </div>
  );
}
