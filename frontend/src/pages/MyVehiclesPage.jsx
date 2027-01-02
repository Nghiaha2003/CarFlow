import React, { useEffect, useState, useCallback } from 'react';
import {
  Car,
  PlusCircle,
  FileCheck2,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Hash,
  ShieldAlert,
  ExternalLink,
  RefreshCw,
  AlertTriangle,
  X,
  FileText,
} from 'lucide-react';
import { apiClient } from '../lib/apiClient';
import { formatVndCompact, vndToUsd } from '../lib/currency';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function MyVehiclesPage() {
  const { user } = useAuth();
  const { lang } = useLanguage();

  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  // New Asset Form
  const [vehicleName, setVehicleName] = useState('');
  const [vehicleSegment, setVehicleSegment] = useState('EV');
  const [manufactureYear, setManufactureYear] = useState(2025);
  const [location, setLocation] = useState('TP. Hồ Chí Minh');
  const [licensePlate, setLicensePlate] = useState('');
  const [chassisNumber, setChassisNumber] = useState('');
  const [engineNumber, setEngineNumber] = useState('');
  const [estimatedValue, setEstimatedValue] = useState('1875000000');
  const [targetApr, setTargetApr] = useState('13.5');
  const [description, setDescription] = useState('');
  const [submittingAsset, setSubmittingAsset] = useState(false);

  // Step 2: Mandatory Legal Documents for New Vehicle Declaration
  const [pendingDocs, setPendingDocs] = useState([]);
  const [newDocType, setNewDocType] = useState('registration');
  const [docError, setDocError] = useState('');

  // Document Upload State (API-05)
  const [uploadingAssetId, setUploadingAssetId] = useState(null);
  const [docTypeMap, setDocTypeMap] = useState({});
  const [resubmittingId, setResubmittingId] = useState(null);

  const loadAssets = useCallback(async (signal) => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const res = await apiClient('/api/v1/assets/my', { signal });
      if (!signal?.aborted) {
        setAssets(res.assets || []);
      }
    } catch (err) {
      if (err.name !== 'AbortError' && !signal?.aborted) {
        setFeedback({
          type: 'error',
          text:
            err.message ||
            (lang === 'vi'
              ? 'Không thể tải danh sách hồ sơ xe. Vui lòng thử lại.'
              : 'Failed to load vehicle records. Please try again.'),
        });
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [user, lang]);

  useEffect(() => {
    const controller = new AbortController();
    loadAssets(controller.signal);
    return () => controller.abort();
  }, [loadAssets]);

  if (!user) {
    return null;
  }

  const canManageAssets = user.role === 'OWNER' || user.role === 'ADMIN';

  const handleFillSampleVehicle = () => {
    const rand = Math.floor(100 + Math.random() * 899);
    setVehicleName('VinFast VF 8 Eco Airport Shuttle');
    setVehicleSegment('EV');
    setManufactureYear(2026);
    setLocation('TP. Hồ Chí Minh');
    setLicensePlate(`51K-${rand}.68`);
    setChassisNumber(`RLNVF8ECO2026VN${rand}`);
    setEngineNumber(`EV-260KW-${rand}`);
    setEstimatedValue('1350000000');
    setTargetApr('14.2');
    setDescription('Đội xe điện hợp đồng chuyên chở hành khách tuyến Sân bay Long Thành - Trung tâm Q.1.');
  };

  const handleAddPendingFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;
    const staged = incoming.map((file, idx) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${idx}`,
      file,
      documentType: newDocType,
    }));
    setPendingDocs((prev) => [...prev, ...staged]);
    setDocError('');
  };

  const handleAddSamplePendingDoc = () => {
    const plateLabel = licensePlate.trim().toUpperCase() || 'PENDING-PLATE';
    const vinLabel = chassisNumber.trim().toUpperCase() || 'PENDING-VIN';
    const payload = {
      issuer: 'Cục Đăng kiểm / Phòng CSGT (Digital Twin Record)',
      vehicleName: vehicleName.trim() || 'Phương tiện CarFlow RWA',
      licensePlate: plateLabel,
      vin: vinLabel,
      documentType: newDocType,
      issuedAt: new Date().toISOString(),
    };
    const safeName = `chung_tu_${newDocType}_${Date.now()}.json`;
    const file = new File([JSON.stringify(payload, null, 2)], safeName, {
      type: 'application/json',
    });
    setPendingDocs((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        documentType: newDocType,
      },
    ]);
    setDocError('');
  };

  const handleRemovePendingDoc = (docId) => {
    setPendingDocs((prev) => prev.filter((d) => d.id !== docId));
  };

  const handleUpdatePendingDocType = (docId, nextType) => {
    setPendingDocs((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, documentType: nextType } : d))
    );
  };

  const handleCreateAsset = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (pendingDocs.length === 0) {
      setDocError(
        lang === 'vi'
          ? 'Bắt buộc tải lên ít nhất 1 chứng từ pháp lý đi kèm trước khi gửi yêu cầu Token hóa.'
          : 'Please attach at least 1 legal document before submitting a tokenization request.'
      );
      return;
    }

    setDocError('');
    setSubmittingAsset(true);
    try {
      const formData = new FormData();
      formData.append('vehicle_name', vehicleName);
      formData.append('vehicle_segment', vehicleSegment);
      formData.append('manufacture_year', String(Number(manufactureYear)));
      formData.append('location', location);
      formData.append('license_plate', licensePlate);
      formData.append('chassis_number', chassisNumber);
      formData.append('engine_number', engineNumber);
      formData.append('estimated_value', String(vndToUsd(estimatedValue)));
      formData.append('target_apr', String(Number(targetApr)));
      formData.append('description', description);
      formData.append(
        'document_types',
        JSON.stringify(pendingDocs.map((d) => d.documentType))
      );
      for (const item of pendingDocs) {
        formData.append('documents', item.file);
      }

      const res = await apiClient('/api/v1/assets', {
        method: 'POST',
        body: formData,
      });
      setFeedback({
        type: 'success',
        text: `${res.message} (Mã xe: ${res.data.asset_code} · ${res.data.document_count ?? pendingDocs.length} chứng từ IPFS)`,
      });
      setVehicleName('');
      setLicensePlate('');
      setChassisNumber('');
      setEngineNumber('');
      setDescription('');
      setPendingDocs([]);
      setDocError('');
      await loadAssets();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmittingAsset(false);
    }
  };

  const handleFileUpload = async (assetId, fileObj = null) => {
    setFeedback(null);
    setUploadingAssetId(assetId);
    const selectedType = docTypeMap[assetId] || 'inspection';
    try {
      let res;
      if (fileObj) {
        const token = localStorage.getItem('carflow_token');
        const formData = new FormData();
        formData.append('document_type', selectedType);
        formData.append('file', fileObj);
        const raw = await fetch(`/api/v1/assets/${assetId}/documents`, {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        });
        res = await raw.json();
        if (!raw.ok) throw new Error(res.message || 'Upload failed');
      } else {
        res = await apiClient(`/api/v1/assets/${assetId}/documents`, {
          method: 'POST',
          body: JSON.stringify({ document_type: selectedType }),
        });
      }

      setFeedback({
        type: 'success',
        text: `IPFS CID: ${res.data.ipfs_cid} · SHA-256: ${res.data.document_hash.slice(0, 18)}...`,
      });
      await loadAssets();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setUploadingAssetId(null);
    }
  };

  const handleResubmit = async (asset) => {
    setFeedback(null);
    setResubmittingId(asset.id);
    try {
      const res = await apiClient(`/api/v1/assets/${asset.id}/resubmit`, {
        method: 'POST',
        body: JSON.stringify({
          request_note: 'Chủ tài sản đã cập nhật hồ sơ và chứng từ minh chứng, đề nghị kiểm duyệt lại.',
        }),
      });
      setFeedback({ type: 'success', text: res.message });
      await loadAssets();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setResubmittingId(null);
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-2">
            {lang === 'vi'
              ? 'Quản lý Hồ sơ Phương tiện & Chứng từ Pháp lý IPFS'
              : 'Vehicle Asset Onboarding & IPFS Legal Proofs'}
          </h1>
        </div>
      </div>

      {!canManageAssets && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium flex items-center gap-2.5">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
          <span>
            {lang === 'vi'
              ? `Bạn đang đăng nhập với vai trò ${user.role}. Chỉ vai trò OWNER hoặc ADMIN mới có quyền khai báo xe mới.`
              : `Signed in as ${user.role}. Only OWNER or ADMIN accounts can register vehicles.`}
          </span>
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

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-7">
        {/* Left: Create Vehicle Form */}
        {canManageAssets && (
          <form
            onSubmit={handleCreateAsset}
            className="xl:col-span-5 bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4 h-fit"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-teal-600" />
                <span>
                  {lang === 'vi' ? 'Khai báo Xe Mới' : 'New Vehicle Declaration'}
                </span>
              </h2>
              <button
                type="button"
                onClick={handleFillSampleVehicle}
                className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              >
                {lang === 'vi' ? 'Điền mẫu nhanh' : 'Fill Sample'}
              </button>
            </div>

            <div className="text-[11px] font-extrabold uppercase tracking-wider text-teal-800 border-b border-slate-200/80 pb-1.5">
              {lang === 'vi'
                ? 'Bước 1: Thông tin phương tiện & định giá'
                : 'Step 1: Vehicle Details & Valuation'}
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                {lang === 'vi' ? 'Tên thương mại phương tiện *' : 'Vehicle Model *'}
              </label>
              <input
                type="text"
                required
                value={vehicleName}
                onChange={(e) => setVehicleName(e.target.value)}
                placeholder="VD: VinFast VF 8 Eco Commercial"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-teal-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  {lang === 'vi' ? 'Biển kiểm soát *' : 'License Plate *'}
                </label>
                <input
                  type="text"
                  required
                  value={licensePlate}
                  onChange={(e) => setLicensePlate(e.target.value)}
                  placeholder="51K-999.88"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono focus:outline-none focus:border-teal-600"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  {lang === 'vi' ? 'Số khung (VIN) *' : 'VIN *'}
                </label>
                <input
                  type="text"
                  required
                  value={chassisNumber}
                  onChange={(e) => setChassisNumber(e.target.value)}
                  placeholder="RLNVF8..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono focus:outline-none focus:border-teal-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  {lang === 'vi' ? 'Phân khúc' : 'Segment'}
                </label>
                <select
                  value={vehicleSegment}
                  onChange={(e) => setVehicleSegment(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold focus:outline-none"
                >
                  <option value="EV">EV</option>
                  <option value="Luxury">Luxury</option>
                  <option value="Logistics">Logistics</option>
                  <option value="Commercial">Commercial</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  {lang === 'vi' ? 'Năm SX' : 'Year'}
                </label>
                <input
                  type="number"
                  value={manufactureYear}
                  onChange={(e) => setManufactureYear(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  APR (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={targetApr}
                  onChange={(e) => setTargetApr(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  {lang === 'vi' ? 'Định giá tài sản (VNĐ) *' : 'Valuation (VNĐ) *'}
                </label>
                <input
                  type="number"
                  required
                  min="25000000"
                  step="1000000"
                  value={estimatedValue}
                  onChange={(e) => setEstimatedValue(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold tabular-nums"
                />
                <span className="block text-[10px] text-slate-600 mt-1 tabular-nums">
                  {formatVndCompact(vndToUsd(estimatedValue), lang)}
                </span>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  {lang === 'vi' ? 'Khu vực khai thác' : 'Location'}
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                {lang === 'vi' ? 'Mô tả phương án khai thác dòng tiền' : 'Operational Revenue Plan'}
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mô tả hợp đồng cho thuê hoặc tuyến vận tải thương mại..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-teal-600"
              />
            </div>

            {/* Step 2: Mandatory Legal Document Upload */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200/90 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-teal-800">
                  {lang === 'vi'
                    ? 'Bước 2: Kho chứng từ pháp lý IPFS (Bắt buộc *)'
                    : 'Step 2: Legal Document Upload (Required *)'}
                </div>
                {pendingDocs.length > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                    {pendingDocs.length} {lang === 'vi' ? 'tệp' : 'files'}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={lang === 'vi' ? 'Loại chứng từ' : 'Document type'}
                  value={newDocType}
                  onChange={(e) => setNewDocType(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700"
                >
                  <option value="registration">
                    {lang === 'vi' ? 'Cà-vẹt Đăng ký xe' : 'Registration (registration)'}
                  </option>
                  <option value="inspection">
                    {lang === 'vi' ? 'Giấy Đăng kiểm' : 'Inspection (inspection)'}
                  </option>
                  <option value="insurance">
                    {lang === 'vi' ? 'Bảo hiểm vật chất' : 'Insurance (insurance)'}
                  </option>
                </select>

                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-slate-800 transition">
                  <UploadCloud className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                  <span>{lang === 'vi' ? 'Chọn tệp tải lên' : 'Choose Files'}</span>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.png,.jpg,.jpeg,.webp,.json,.txt"
                    className="hidden"
                    onChange={(e) => {
                      handleAddPendingFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={handleAddSamplePendingDoc}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 border border-teal-200 text-xs font-bold text-teal-900 transition"
                >
                  <span>
                    {lang === 'vi' ? '+ Tạo chứng từ số mẫu' : '+ Add Sample Proof'}
                  </span>
                </button>
              </div>

              {pendingDocs.length === 0 ? (
                <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/80 px-3 py-2.5 text-xs text-amber-900 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {lang === 'vi'
                      ? 'Vui lòng đính kèm ít nhất 1 chứng từ pháp lý (Cà-vẹt, Đăng kiểm hoặc Bảo hiểm) mới được gửi yêu cầu Token hóa.'
                      : 'Attach at least 1 legal proof (Registration, Inspection, or Insurance) before submitting for tokenization.'}
                  </span>
                </div>
              ) : (
                <div className="space-y-2">
                  {pendingDocs.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl bg-white border border-slate-200/80 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0 flex items-center gap-2 flex-1">
                        <FileText className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-slate-800 truncate">{item.file.name}</div>
                          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                            <select
                              aria-label={lang === 'vi' ? 'Loại tệp đính kèm' : 'Attached file type'}
                              value={item.documentType}
                              onChange={(e) => handleUpdatePendingDocType(item.id, e.target.value)}
                              className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200"
                            >
                              <option value="registration">registration</option>
                              <option value="inspection">inspection</option>
                              <option value="insurance">insurance</option>
                            </select>
                            <span className="text-[10px] text-slate-600 tabular-nums">
                              {Math.max(0.1, item.file.size / 1024).toFixed(1)} KB
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={lang === 'vi' ? `Gỡ tệp ${item.file.name}` : `Remove ${item.file.name}`}
                        onClick={() => handleRemovePendingDoc(item.id)}
                        className="min-w-[30px] min-h-[30px] rounded-lg hover:bg-rose-50 text-slate-500 hover:text-rose-700 flex items-center justify-center shrink-0 transition"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                  <p className="text-[11px] font-semibold text-emerald-800 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span>
                      {lang === 'vi'
                        ? `Đã đính kèm ${pendingDocs.length} chứng từ — Sẵn sàng gửi duyệt Token hóa.`
                        : `${pendingDocs.length} document(s) attached — Ready to submit for review.`}
                    </span>
                  </p>
                </div>
              )}

              {docError && (
                <p role="alert" className="text-xs font-semibold text-rose-700">
                  {docError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submittingAsset || pendingDocs.length === 0}
              className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-extrabold uppercase tracking-wider cf-btn-press"
            >
              {submittingAsset
                ? lang === 'vi'
                  ? 'Đang khởi tạo hồ sơ & băm IPFS...'
                  : 'Submitting & hashing IPFS...'
                : lang === 'vi'
                ? 'Khai báo Xe & Gửi Yêu cầu Token hóa'
                : 'Register Vehicle & Request Tokenization'}
            </button>
            {pendingDocs.length === 0 && (
              <p className="text-[11px] text-center text-slate-600">
                {lang === 'vi'
                  ? 'Nút gửi sẽ được mở khóa sau khi hoàn tất Bước 2 (đính kèm ít nhất 1 chứng từ).'
                  : 'Submit unlocks once Step 2 has at least 1 attached legal document.'}
              </p>
            )}
          </form>
        )}

        {/* Right: Vehicle Fleet & IPFS Legal Document Vault (API-05) */}
        <div className={canManageAssets ? 'xl:col-span-7 space-y-4' : 'xl:col-span-12 space-y-4'}>
          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-56 rounded-3xl bg-white border border-slate-200 animate-pulse" />
              ))}
            </div>
          ) : assets.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center">
              <FileCheck2 className="w-9 h-9 text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-800">
                {lang === 'vi' ? 'Chưa có phương tiện nào thuộc tài khoản này' : 'No vehicles declared yet'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {lang === 'vi'
                  ? 'Sử dụng biểu mẫu bên trái để khai báo phương tiện đầu tiên và tải hồ sơ lên IPFS.'
                  : 'Use the declaration form on the left to register your first vehicle.'}
              </p>
            </div>
          ) : (
            assets.map((asset) => (
              <div
                key={asset.id}
                className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm cf-card-subtle space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-extrabold px-2 py-0.5 rounded bg-navy-900 text-teal-300">
                        {asset.assetCode}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          asset.tokenizationStatus === 'TOKENIZED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : asset.tokenizationStatus === 'PENDING_REVIEW'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {asset.tokenizationStatus === 'TOKENIZED'
                          ? lang === 'vi'
                            ? 'ĐÃ TOKEN HÓA'
                            : 'TOKENIZED'
                          : asset.tokenizationStatus === 'PENDING_REVIEW'
                          ? lang === 'vi'
                            ? 'CHỜ DUYỆT'
                            : 'PENDING_REVIEW'
                          : asset.tokenizationStatus === 'REJECTED'
                          ? lang === 'vi'
                            ? 'BỊ TỪ CHỐI'
                            : 'REJECTED'
                          : asset.tokenizationStatus}
                      </span>
                      <span className="text-xs font-mono text-slate-500">
                        {asset.licensePlate} · VIN: {asset.chassisNumber}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 mt-1.5">
                      {asset.vehicleName}
                    </h3>
                  </div>

                  <div className="text-left sm:text-right shrink-0">
                    <div className="text-[10px] font-bold uppercase text-slate-600">
                      {lang === 'vi' ? 'ĐỊNH GIÁ' : 'VALUATION'}
                    </div>
                    <div className="text-lg font-extrabold text-slate-900 tabular-nums">
                      {formatVndCompact(asset.estimatedValue, lang)}
                    </div>
                  </div>
                </div>

                {asset.tokenizationStatus === 'REJECTED' && (() => {
                  const latestRejected =
                    asset.tokenizationRequests?.find((r) => r.requestStatus === 'rejected') ||
                    asset.tokenizationRequests?.[0];
                  return (
                    <div
                      role="alert"
                      className="rounded-2xl bg-rose-50 border border-rose-200 p-4 space-y-2.5 text-xs text-rose-900"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-extrabold flex items-center gap-1.5 text-rose-800">
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                          <span>
                            {lang === 'vi'
                              ? 'Hồ sơ bị từ chối — Cần cập nhật lại'
                              : 'Application Rejected — Update Required'}
                          </span>
                        </div>
                        {canManageAssets && (
                          <button
                            type="button"
                            disabled={resubmittingId === asset.id}
                            onClick={() => handleResubmit(asset)}
                            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold cf-btn-press"
                          >
                            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {resubmittingId === asset.id
                                ? lang === 'vi'
                                  ? 'Đang gửi...'
                                  : 'Submitting...'
                                : lang === 'vi'
                                ? 'Gửi duyệt lại'
                                : 'Resubmit for Review'}
                            </span>
                          </button>
                        )}
                      </div>
                      <div className="p-3 rounded-xl bg-white border border-rose-200/80 text-sm font-semibold text-rose-900">
                        <span className="text-xs font-bold uppercase text-rose-700 mr-1.5">
                          {lang === 'vi' ? 'Lý do từ chối:' : 'Rejection reason:'}
                        </span>
                        {latestRejected?.reviewNote ||
                          (lang === 'vi'
                            ? 'Quản trị viên chưa ghi nhận chi tiết lý do.'
                            : 'No detailed rejection reason provided.')}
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
                            ·{' '}
                            {new Date(latestRejected.reviewedAt).toLocaleString(
                              lang === 'vi' ? 'vi-VN' : 'en-US'
                            )}
                          </span>
                        )}
                        <span>
                          ·{' '}
                          {lang === 'vi'
                            ? 'Vui lòng bổ sung chứng từ IPFS bên dưới rồi bấm "Gửi duyệt lại".'
                            : 'Upload updated IPFS documents below, then click "Resubmit for Review".'}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                {/* Uploaded IPFS Documents */}
                <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                    <span>
                      {lang === 'vi'
                        ? `Kho Chứng từ Pháp lý IPFS (${asset.documents?.length || 0} tài liệu)`
                        : `IPFS Legal Document Vault (${asset.documents?.length || 0} files)`}
                    </span>
                  </div>

                  {asset.documents?.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-2.5 rounded-xl bg-white border border-slate-200/80 cf-card-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0 flex items-start gap-2.5">
                        {/\.(png|jpe?g|webp|gif)$/i.test(doc.fileName || '') && doc.fileUrl && (
                          <img
                            src={doc.fileUrl}
                            alt={doc.fileName}
                            className="w-14 h-11 object-cover rounded-lg border border-slate-200 shrink-0"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-slate-800 flex items-center gap-1.5">
                            <span className="uppercase text-[10px] px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
                              {doc.documentType}
                            </span>
                            <span className="truncate">{doc.fileName}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono truncate mt-1 flex items-center gap-1">
                            <Hash className="w-3 h-3 text-slate-600 shrink-0" />
                            <span>CID: {doc.ipfsCid}</span>
                          </div>
                        </div>
                      </div>
                      {doc.fileUrl && (
                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-blue hover:underline shrink-0"
                        >
                          <span>{lang === 'vi' ? 'Mở bản lưu' : 'Open File'}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ))}

                  {/* Upload Action Bar (API-05) */}
                  {canManageAssets && (
                    <div className="pt-2 flex flex-wrap items-center gap-2">
                      <select
                        value={docTypeMap[asset.id] || 'inspection'}
                        onChange={(e) =>
                          setDocTypeMap((prev) => ({ ...prev, [asset.id]: e.target.value }))
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700"
                      >
                        <option value="registration">Cà-vẹt Đăng ký xe (registration)</option>
                        <option value="inspection">Giấy Đăng kiểm (inspection)</option>
                        <option value="insurance">Bảo hiểm vật chất (insurance)</option>
                      </select>

                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 cf-btn-press">
                        <UploadCloud className="w-3.5 h-3.5 text-brand-blue" />
                        <span>{lang === 'vi' ? 'Chọn tệp tải lên IPFS' : 'Upload File to IPFS'}</span>
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files?.[0]) {
                              handleFileUpload(asset.id, e.target.files[0]);
                              e.target.value = '';
                            }
                          }}
                        />
                      </label>

                      <button
                        type="button"
                        disabled={uploadingAssetId === asset.id}
                        onClick={() => handleFileUpload(asset.id, null)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-xs font-bold cf-btn-press"
                      >
                        <span>
                          {uploadingAssetId === asset.id
                            ? 'Đang băm IPFS...'
                            : lang === 'vi'
                            ? '+ Ký số & Băm Chứng từ Mẫu'
                            : '+ Hash Digital Proof'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
