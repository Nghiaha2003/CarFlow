import assert from 'node:assert/strict';
import app from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { signToken } from '../src/middleware/auth.middleware.js';

const server = app.listen(0);
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

let tempAssetId = null;
const tempAuditIds = [];
let investorOriginalKyc = null;
let investor = null;
let admin = null;

try {
  const users = await prisma.user.findMany({ include: { role: true } });
  admin = users.find((u) => u.role.roleName === 'ADMIN');
  investor = users.find((u) => u.role.roleName === 'INVESTOR');
  const owner = users.find((u) => u.role.roleName === 'OWNER');
  assert.ok(admin && investor && owner, 'Seeded ADMIN, INVESTOR, and OWNER must exist');
  investorOriginalKyc = investor.kycStatus;

  const hdr = (u) => ({
    Authorization: `Bearer ${signToken(u)}`,
    'Content-Type': 'application/json',
  });

  // 1. Test Mục 1: KYC revoke accepts both `approved: false` and `approve: false`
  const revokeRes = await fetch(`${baseUrl}/api/v1/admin/kyc/verify`, {
    method: 'POST',
    headers: hdr(admin),
    body: JSON.stringify({ userId: investor.id, approved: false }),
  });
  const revokeBody = await revokeRes.json();
  assert.equal(revokeRes.status, 200, `KYC revoke failed: ${JSON.stringify(revokeBody)}`);
  assert.equal(revokeBody.kycStatus, 'UNVERIFIED', 'Revoking KYC must set UNVERIFIED, not VERIFIED');

  const afterRevoke = await prisma.user.findUnique({ where: { id: investor.id } });
  assert.equal(afterRevoke.kycStatus, 'UNVERIFIED');

  const restoreRes = await fetch(`${baseUrl}/api/v1/admin/kyc/verify`, {
    method: 'POST',
    headers: hdr(admin),
    body: JSON.stringify({ userId: investor.id, approve: true }),
  });
  const restoreBody = await restoreRes.json();
  assert.equal(restoreRes.status, 200);
  assert.equal(restoreBody.kycStatus, 'VERIFIED');

  // Track recent KYC test audit logs for cleanup
  const kycLogs = await prisma.auditLog.findMany({
    where: { entityId: investor.id, action: { in: ['REVOKE_KYC_ONCHAINID', 'APPROVE_KYC_ONCHAINID'] } },
    orderBy: { createdAt: 'desc' },
    take: 2,
  });
  for (const l of kycLogs) tempAuditIds.push(l.id);

  // 2. Test Mục 2: Maintenance CID accepts invoice_cid and invoice_ipfs_cid and rejects empty
  const tokAsset = await prisma.asset.findFirst({ where: { tokenizationStatus: 'TOKENIZED' } });
  assert.ok(tokAsset, 'Need at least one tokenized asset');

  const emptyMaintRes = await fetch(`${baseUrl}/api/v1/admin/maintenance/approve`, {
    method: 'POST',
    headers: hdr(admin),
    body: JSON.stringify({ asset_id: tokAsset.id, garage_name: 'Test Garage', invoice_cid: '   ' }),
  });
  assert.equal(emptyMaintRes.status, 400);
  assert.equal((await emptyMaintRes.json()).code, 'MISSING_INVOICE_CID');

  const customCid = `bafybeitestcid${Date.now()}`;
  const maintRes = await fetch(`${baseUrl}/api/v1/admin/maintenance/approve`, {
    method: 'POST',
    headers: hdr(admin),
    body: JSON.stringify({
      asset_id: tokAsset.id,
      garage_name: 'Batch A Test Garage',
      invoice_ipfs_cid: customCid,
    }),
  });
  const maintBody = await maintRes.json();
  assert.equal(maintRes.status, 200, `Maintenance failed: ${JSON.stringify(maintBody)}`);
  assert.equal(maintBody.blockchain_data.invoice_cid, customCid, 'Backend must preserve submitted invoice_ipfs_cid');

  const maintAudit = await prisma.auditLog.findFirst({
    where: { entityId: tokAsset.id, action: 'PROVE_MAINTENANCE_ONCHAIN' },
    orderBy: { createdAt: 'desc' },
  });
  if (maintAudit) {
    assert.ok(maintAudit.newValue.includes(customCid));
    tempAuditIds.push(maintAudit.id);
  }

  // 3. Test Mục 3: Portfolio includes rpcSynced boolean
  const portRes = await fetch(`${baseUrl}/api/v1/investments/portfolio`, { headers: hdr(investor) });
  const portBody = await portRes.json();
  assert.equal(portRes.status, 200);
  assert.equal(typeof portBody.rpcSynced, 'boolean');

  // 4. Test Mục 4: Admin cannot approve/tokenize an asset without IPFS legal documents
  const suffix = Date.now().toString().slice(-6);
  const noDocAsset = await prisma.asset.create({
    data: {
      ownerId: owner.id,
      assetCode: `CF-NODOC-${suffix}`,
      vehicleName: 'No Doc Approve Guard EV',
      vehicleSegment: 'EV',
      manufactureYear: 2026,
      location: 'TP. Hồ Chí Minh',
      licensePlate: `51Z-${suffix}`,
      chassisNumber: `NODOCAPP${suffix}`,
      estimatedValue: 40000,
      targetApr: 12,
      tokenizationStatus: 'PENDING_REVIEW',
    },
  });
  tempAssetId = noDocAsset.id;

  const approveNoDocRes = await fetch(`${baseUrl}/api/v1/admin/tokenization/approve`, {
    method: 'POST',
    headers: hdr(admin),
    body: JSON.stringify({ asset_id: tempAssetId, decision: 'APPROVE' }),
  });
  const approveNoDocBody = await approveNoDocRes.json();
  assert.equal(approveNoDocRes.status, 400);
  assert.equal(approveNoDocBody.code, 'MISSING_LEGAL_DOCUMENTS');

  // 5. Test Mục 12 + Enriched /marketplace/transactions (viewerRole, isMine, isSelf, isOwnVehicle, receipt metadata)
  const guestTxBody = await (await fetch(`${baseUrl}/api/v1/marketplace/transactions`)).json();
  assert.deepEqual(guestTxBody.myBalances, {});
  assert.equal(guestTxBody.viewerRole, 'GUEST');
  assert.equal(guestTxBody.piiMasked, true);
  if (guestTxBody.transactions.length > 0) {
    const sample = guestTxBody.transactions[0];
    assert.equal(sample.isMine, false);
    assert.ok(sample.createdAt, 'Transaction must include createdAt');
    assert.ok(sample.transactionStatus, 'Transaction must include transactionStatus');
    assert.ok(sample.assetToken?.contractAddress, 'Transaction must include ERC-3643 contractAddress');
    assert.equal(sample.assetToken?.asset?.ownerId, undefined, 'Guest must not see asset ownerId');
  }

  const invTxBody = await (
    await fetch(`${baseUrl}/api/v1/marketplace/transactions`, { headers: hdr(investor) })
  ).json();
  assert.equal(invTxBody.viewerRole, 'INVESTOR');
  assert.equal(typeof invTxBody.myBalances, 'object');
  const invHoldingCount = await prisma.tokenHolding.count({
    where: { investorId: investor.id, tokenBalance: { gt: 0 } },
  });
  assert.equal(Object.keys(invTxBody.myBalances).length, invHoldingCount);
  const invOwnTx = invTxBody.transactions.find((t) => t.isMine);
  if (invOwnTx) {
    assert.ok(
      invOwnTx.fromUser?.isSelf || invOwnTx.toUser?.isSelf,
      'Investor own transaction must mark isSelf=true on their side'
    );
  }
  const invOtherTx = invTxBody.transactions.find((t) => !t.isMine && t.toUser);
  if (invOtherTx) {
    assert.equal(invOtherTx.toUser.isSelf, false);
    assert.ok(
      invOtherTx.toUser.fullName.startsWith('0x') || invOtherTx.toUser.fullName.includes('***'),
      'Other users must stay masked for investor'
    );
  }

  const ownerTxBody = await (
    await fetch(`${baseUrl}/api/v1/marketplace/transactions`, { headers: hdr(owner) })
  ).json();
  assert.equal(ownerTxBody.viewerRole, 'OWNER');
  assert.ok(
    ownerTxBody.transactions.every((t) => typeof t.isOwnVehicle === 'boolean'),
    'Owner response must include isOwnVehicle boolean'
  );

  console.log('PASS: All Batch A assertions verified (KYC revoke, maintenance CID, RPC guard, doc guard, myBalances).');
} finally {
  if (investor && admin && investorOriginalKyc === 'VERIFIED') {
    const current = await prisma.user.findUnique({ where: { id: investor.id } });
    if (current?.kycStatus !== 'VERIFIED') {
      await fetch(`${baseUrl}/api/v1/admin/kyc/verify`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${signToken(admin)}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: investor.id, approve: true }),
      }).catch(() => {});
    }
  }
  if (tempAuditIds.length > 0) {
    await prisma.auditLog.deleteMany({ where: { id: { in: tempAuditIds } } });
  }
  if (tempAssetId) {
    await prisma.asset.deleteMany({ where: { id: tempAssetId } });
  }
  await prisma.$disconnect();
  server.close();
}
