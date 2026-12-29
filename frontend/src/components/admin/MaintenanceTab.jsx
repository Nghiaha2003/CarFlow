import React from 'react';

export default function MaintenanceTab({
  lang,
  allAssets,
  tokenizedAssets,
  operators,
  assignments,
  busyId,
  maintAssetId,
  setMaintAssetId,
  garageName,
  setGarageName,
  invoiceCid,
  setInvoiceCid,
  assignAssetId,
  setAssignAssetId,
  assignOperatorId,
  setAssignOperatorId,
  onProveMaintenance,
  onAssignOperator,
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <form
        onSubmit={onProveMaintenance}
        className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4"
      >
        <h2 className="text-base font-extrabold text-slate-900">
          {lang === 'vi'
            ? 'Phê duyệt Bảo dưỡng Lớn & Ghi Bằng chứng'
            : 'Approve & Prove Maintenance On-Chain'}
        </h2>
        <p className="text-xs text-slate-600">
          {lang === 'vi'
            ? 'Ghi bất biến mã CID hóa đơn bảo dưỡng lên hợp đồng VehicleIdentityRegistry nhằm chống sửa đổi lịch sử khấu hao xe.'
            : 'Records an immutable maintenance invoice CID onto VehicleIdentityRegistry.'}
        </p>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            {lang === 'vi' ? 'Chọn phương tiện đã Token hóa' : 'Select Tokenized Vehicle'}
          </label>
          <select
            value={maintAssetId}
            onChange={(e) => setMaintAssetId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
          >
            {tokenizedAssets.map((a) => (
              <option key={a.id} value={a.id}>
                {a.assetCode} — {a.vehicleName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            {lang === 'vi' ? 'Xưởng dịch vụ thực hiện' : 'Authorized Garage Name'}
          </label>
          <input
            type="text"
            required
            value={garageName}
            onChange={(e) => setGarageName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            {lang === 'vi' ? 'Mã IPFS CID của hóa đơn bảo dưỡng' : 'Maintenance Invoice IPFS CID'}
          </label>
          <input
            type="text"
            required
            value={invoiceCid}
            onChange={(e) => setInvoiceCid(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
          />
        </div>
        <button
          type="submit"
          disabled={busyId === 'maint' || tokenizedAssets.length === 0}
          className="w-full min-h-[44px] py-3 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:opacity-50 text-white text-xs font-extrabold uppercase tracking-wider transition"
        >
          {busyId === 'maint'
            ? lang === 'vi'
              ? 'Đang ghi lên Blockchain...'
              : 'Recording on Blockchain...'
            : lang === 'vi'
            ? 'Ghi Bằng chứng Bảo dưỡng Bất biến'
            : 'Record Maintenance Proof On-Chain'}
        </button>
      </form>

      <form
        onSubmit={onAssignOperator}
        className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4"
      >
        <h2 className="text-base font-extrabold text-slate-900">
          {lang === 'vi' ? 'Phân công Người vận hành Đội xe' : 'Assign Verified Fleet Operator'}
        </h2>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            {lang === 'vi' ? 'Phương tiện' : 'Vehicle'}
          </label>
          <select
            value={assignAssetId}
            onChange={(e) => setAssignAssetId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
          >
            {allAssets.map((a) => (
              <option key={a.id} value={a.id}>
                {a.assetCode} — {a.vehicleName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            {lang === 'vi' ? 'Người vận hành / Tài xế (OPERATOR)' : 'Operator'}
          </label>
          <select
            value={assignOperatorId}
            onChange={(e) => setAssignOperatorId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
          >
            {operators.map((op) => (
              <option key={op.id} value={op.id}>
                {op.fullName} ({op.email})
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={busyId === 'assign' || operators.length === 0}
          className="w-full min-h-[44px] py-3 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-xs font-extrabold uppercase tracking-wider transition"
        >
          {lang === 'vi' ? 'Lưu Phân công Vận hành' : 'Assign Operator'}
        </button>

        <div className="pt-3 border-t border-slate-100 space-y-2">
          <div className="text-[11px] font-bold uppercase text-slate-600">
            {lang === 'vi' ? 'Danh sách phân công hiện hành:' : 'Active Assignments:'}
          </div>
          {assignments.map((asg) => (
            <div
              key={asg.id}
              className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs flex justify-between"
            >
              <span className="font-bold text-slate-800">{asg.asset.assetCode}</span>
              <span className="text-slate-600">{asg.operator.fullName}</span>
            </div>
          ))}
        </div>
      </form>
    </div>
  );
}
