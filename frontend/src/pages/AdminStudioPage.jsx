import React, { useEffect, useState, useCallback } from 'react';
import { Zap, Wrench, ShieldCheck, CheckCircle2, AlertCircle, Users } from 'lucide-react';
import { apiClient } from '../lib/apiClient';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import OnboardingTab from '../components/admin/OnboardingTab';
import MaintenanceTab from '../components/admin/MaintenanceTab';
import KycTab from '../components/admin/KycTab';
import UsersTab from '../components/admin/UsersTab';

export default function AdminStudioPage() {
  const { user } = useAuth();
  const { lang } = useLanguage();

  const [tab, setTab] = useState('onboarding');
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);

  const [maintAssetId, setMaintAssetId] = useState('');
  const [garageName, setGarageName] = useState('VinFast Service Center Quận 7');
  const [invoiceCid, setInvoiceCid] = useState(
    'bafybeihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku'
  );

  const [assignAssetId, setAssignAssetId] = useState('');
  const [assignOperatorId, setAssignOperatorId] = useState('');

  const loadOverview = useCallback(
    async (signal) => {
      if (!user || user.role !== 'ADMIN') {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const res = await apiClient('/api/v1/admin/overview', { signal });
        if (!signal?.aborted) {
          setOverview(res);
          const firstTokenized = res.assets?.find((a) => a.tokenizationStatus === 'TOKENIZED');
          if (firstTokenized) {
            setMaintAssetId((prev) => prev || firstTokenized.id);
            setAssignAssetId((prev) => prev || firstTokenized.id);
          }
          const firstOp = res.users?.find((u) => u.role === 'OPERATOR');
          if (firstOp) {
            setAssignOperatorId((prev) => prev || firstOp.id);
          }
        }
      } catch (err) {
        if (err.name !== 'AbortError' && !signal?.aborted) {
          setFeedback({
            type: 'error',
            text:
              err.message ||
              (lang === 'vi'
                ? 'Không thể tải dữ liệu quản trị. Vui lòng kiểm tra kết nối máy chủ.'
                : 'Failed to load admin overview. Please check server connection.'),
          });
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [user, lang]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadOverview(controller.signal);
    return () => controller.abort();
  }, [loadOverview]);

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const res = await apiClient('/api/v1/admin/users');
      setUsers(res.users || []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setUsersLoading(false);
    }
  }, []);

  const handleToggleUserStatus = async (u) => {
    setFeedback(null);
    setBusyId(`user-${u.id}`);
    try {
      const nextStatus = u.status === 'active' ? 'locked' : 'active';
      const res = await apiClient(`/api/v1/admin/users/${u.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setFeedback({ type: 'success', text: res.message });
      await loadUsers();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  useEffect(() => {
    if (tab === 'users') loadUsers();
  }, [tab, loadUsers]);

  if (!user || user.role !== 'ADMIN') return null;

  const handleApproveTokenization = async (asset, decision = 'APPROVE', customReviewNote = '') => {
    setFeedback(null);
    const trimmedNote = String(customReviewNote || '').trim();
    if (decision === 'REJECT' && !trimmedNote) {
      setFeedback({
        type: 'error',
        text:
          lang === 'vi'
            ? 'Vui lòng nhập lý do từ chối hồ sơ phương tiện.'
            : 'Please enter a rejection reason before rejecting.',
      });
      return false;
    }

    setBusyId(asset.id);
    try {
      const res = await apiClient('/api/v1/admin/tokenization/approve', {
        method: 'POST',
        body: JSON.stringify({
          asset_id: asset.id,
          decision,
          total_shares: Math.round(asset.estimatedValue / 10),
          unit_price: 10,
          review_note:
            decision === 'APPROVE'
              ? trimmedNote ||
                'Đã kiểm duyệt hồ sơ pháp lý IPFS và kích hoạt phát hành ERC-3643 + ERC-4626.'
              : trimmedNote,
        }),
      });
      setFeedback({
        type: 'success',
        text:
          decision === 'APPROVE'
            ? `${res.message} · ShareToken: ${res.data.share_token_address.slice(0, 10)}... · Vault: ${res.data.dividend_vault_address.slice(0, 10)}... · Tx: ${res.data.mint_tx_hash.slice(0, 14)}...`
            : `${res.message} (${lang === 'vi' ? 'Lý do' : 'Reason'}: ${trimmedNote})`,
      });
      await loadOverview();
      return true;
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const handleVerifyKyc = async (targetUser, approved = true) => {
    setFeedback(null);
    setBusyId(targetUser.id);
    try {
      const res = await apiClient('/api/v1/admin/kyc/verify', {
        method: 'POST',
        body: JSON.stringify({ userId: targetUser.id, approve: approved }),
      });
      setFeedback({ type: 'success', text: `${res.message} (Tx: ${res.txHash.slice(0, 16)}...)` });
      await loadOverview();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleProveMaintenance = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setBusyId('maint');
    try {
      const res = await apiClient('/api/v1/admin/maintenance/approve', {
        method: 'POST',
        body: JSON.stringify({
          asset_id: maintAssetId,
          garage_name: garageName,
          invoice_cid: invoiceCid,
        }),
      });
      setFeedback({
        type: 'success',
        text: `${res.message} (Tx: ${res.blockchain_data.transaction_hash.slice(0, 18)}...)`,
      });
      await loadOverview();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleAssignOperator = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setBusyId('assign');
    try {
      const res = await apiClient('/api/v1/admin/operators/assign', {
        method: 'POST',
        body: JSON.stringify({ assetId: assignAssetId, operatorId: assignOperatorId }),
      });
      setFeedback({ type: 'success', text: res.message });
      await loadOverview();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const pendingAssets = overview?.assets?.filter((a) => a.tokenizationStatus === 'PENDING_REVIEW') || [];
  const rejectedAssets = overview?.assets?.filter((a) => a.tokenizationStatus === 'REJECTED') || [];
  const tokenizedAssets = overview?.assets?.filter((a) => a.tokenizationStatus === 'TOKENIZED') || [];
  const operators = overview?.users?.filter((u) => u.role === 'OPERATOR') || [];

  const tabs = [
    { id: 'onboarding', icon: Zap, label: lang === 'vi' ? `DUYỆT TOKEN HÓA (${pendingAssets.length})` : `ASSET ONBOARDING (${pendingAssets.length})` },
    { id: 'maintenance', icon: Wrench, label: lang === 'vi' ? 'BẢO DƯỠNG & PHÂN CÔNG' : 'MAINTENANCE & OPERATORS' },
    { id: 'kyc', icon: ShieldCheck, label: lang === 'vi' ? `DUYỆT KYC (${overview?.users?.length || 0})` : `KYC REVIEW (${overview?.users?.length || 0})` },
    { id: 'users', icon: Users, label: lang === 'vi' ? 'TÀI KHOẢN' : 'ACCOUNTS' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {lang === 'vi' ? 'Admin Studio — Quản trị Hệ thống' : 'Admin Studio'}
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          {lang === 'vi'
            ? 'Kiểm duyệt hồ sơ xe, phát hành hợp đồng ERC-3643, xác thực KYC và phân công vận hành.'
            : 'Review vehicle dossiers, deploy ERC-3643 contracts, manage KYC, and assign operators.'}
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 p-2 inline-flex flex-wrap gap-2 shadow-sm">
        {tabs.map(({ id, icon: Icon, label }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-xl text-xs font-extrabold tracking-wider uppercase transition-all duration-200 cf-btn-press ${
                active ? 'bg-navy-900 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-teal-400' : 'text-slate-600'}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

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
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {loading ? (
        <div className="h-80 rounded-3xl bg-white border border-slate-200 animate-pulse" />
      ) : (
        <div key={tab} className="cf-tab-in">
          {tab === 'onboarding' ? (
            <OnboardingTab
              lang={lang}
              pendingAssets={pendingAssets}
              rejectedAssets={rejectedAssets}
              tokenizedAssets={tokenizedAssets}
              coreContracts={overview?.coreContracts}
              busyId={busyId}
              onApprove={handleApproveTokenization}
            />
          ) : tab === 'maintenance' ? (
            <MaintenanceTab
              lang={lang}
              allAssets={overview?.assets || []}
              tokenizedAssets={tokenizedAssets}
              operators={operators}
              assignments={overview?.assignments || []}
              busyId={busyId}
              maintAssetId={maintAssetId}
              setMaintAssetId={setMaintAssetId}
              garageName={garageName}
              setGarageName={setGarageName}
              invoiceCid={invoiceCid}
              setInvoiceCid={setInvoiceCid}
              assignAssetId={assignAssetId}
              setAssignAssetId={setAssignAssetId}
              assignOperatorId={assignOperatorId}
              setAssignOperatorId={setAssignOperatorId}
              onProveMaintenance={handleProveMaintenance}
              onAssignOperator={handleAssignOperator}
            />
          ) : tab === 'kyc' ? (
            <KycTab
              lang={lang}
              users={overview?.users || []}
              busyId={busyId}
              onVerifyKyc={handleVerifyKyc}
            />
          ) : (
            <UsersTab
              lang={lang}
              users={users}
              usersLoading={usersLoading}
              currentUserId={user.id}
              busyId={busyId}
              onToggleStatus={handleToggleUserStatus}
            />
          )}
        </div>
      )}
    </div>
  );
}
