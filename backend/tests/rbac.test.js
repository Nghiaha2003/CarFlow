import assert from 'node:assert/strict';
import app from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { signToken } from '../src/middleware/auth.middleware.js';

const server = app.listen(0);
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

let tempDraftId = null;

try {
  const users = await prisma.user.findMany({ include: { role: true } });
  const admin = users.find((u) => u.role.roleName === 'ADMIN');
  const owner = users.find((u) => u.role.roleName === 'OWNER');
  const investor = users.find((u) => u.role.roleName === 'INVESTOR');
  const operator = users.find((u) => u.role.roleName === 'OPERATOR');
  assert.ok(admin && owner && investor && operator, 'All 4 seeded roles must exist');

  const hdr = (u) => ({ Authorization: `Bearer ${signToken(u)}` });

  // 1. /system/progress: ADMIN-only
  assert.equal((await fetch(`${baseUrl}/api/v1/system/progress`)).status, 401);
  assert.equal((await fetch(`${baseUrl}/api/v1/system/progress`, { headers: hdr(investor) })).status, 403);
  assert.equal((await fetch(`${baseUrl}/api/v1/system/progress`, { headers: hdr(admin) })).status, 200);

  // 2. /assets/my: OWNER & ADMIN only
  assert.equal((await fetch(`${baseUrl}/api/v1/assets/my`)).status, 401);
  assert.equal((await fetch(`${baseUrl}/api/v1/assets/my`, { headers: hdr(investor) })).status, 403);
  assert.equal((await fetch(`${baseUrl}/api/v1/assets/my`, { headers: hdr(operator) })).status, 403);
  assert.equal((await fetch(`${baseUrl}/api/v1/assets/my`, { headers: hdr(owner) })).status, 200);

  // 3. /investments/portfolio: INVESTOR & ADMIN only
  assert.equal((await fetch(`${baseUrl}/api/v1/investments/portfolio`)).status, 401);
  assert.equal((await fetch(`${baseUrl}/api/v1/investments/portfolio`, { headers: hdr(owner) })).status, 403);
  assert.equal((await fetch(`${baseUrl}/api/v1/investments/portfolio`, { headers: hdr(operator) })).status, 403);
  assert.equal((await fetch(`${baseUrl}/api/v1/investments/portfolio`, { headers: hdr(investor) })).status, 200);

  // 4. /reports/audit & /reports/generate
  assert.equal((await fetch(`${baseUrl}/api/v1/reports/audit`)).status, 401);

  const invAudit = await (await fetch(`${baseUrl}/api/v1/reports/audit`, { headers: hdr(investor) })).json();
  assert.equal(invAudit.canViewAuditLogs, false);
  assert.equal(invAudit.auditLogs.length, 0);
  assert.equal(invAudit.reportLogs.length, 0);
  for (const v of invAudit.verifications) {
    if (v.offchainVin) assert.ok(v.offchainVin.startsWith('***'), `Investor VIN must be masked, got ${v.offchainVin}`);
  }

  const admAudit = await (await fetch(`${baseUrl}/api/v1/reports/audit`, { headers: hdr(admin) })).json();
  assert.equal(admAudit.canViewAuditLogs, true);

  assert.equal(
    (
      await fetch(`${baseUrl}/api/v1/reports/generate`, {
        method: 'POST',
        headers: { ...hdr(investor), 'Content-Type': 'application/json' },
        body: JSON.stringify({ report_type: 'operation_summary' }),
      })
    ).status,
    403
  );
  assert.equal(
    (
      await fetch(`${baseUrl}/api/v1/reports/generate`, {
        method: 'POST',
        headers: { ...hdr(operator), 'Content-Type': 'application/json' },
        body: JSON.stringify({ report_type: 'transaction_summary' }),
      })
    ).status,
    403
  );

  // 5. /operation/records: auth required; OPERATOR restricted to assigned vehicles
  assert.equal((await fetch(`${baseUrl}/api/v1/operation/records`)).status, 401);
  assert.equal((await fetch(`${baseUrl}/api/v1/operation/records`, { headers: hdr(investor) })).status, 403);
  const opGet = await (await fetch(`${baseUrl}/api/v1/operation/records`, { headers: hdr(operator) })).json();
  assert.equal(opGet.success, true);

  // Create a temp DRAFT vehicle owned by admin (not owner, not assigned to operator)
  const draft = await prisma.asset.create({
    data: {
      assetCode: `CF-RBAC-${Date.now()}`,
      ownerId: admin.id,
      vehicleName: 'RBAC Test Draft',
      vehicleSegment: 'EV',
      licensePlate: `88R-${String(Date.now()).slice(-5)}`,
      chassisNumber: `VIN-RBAC-${Date.now()}`,
      manufactureYear: 2026,
      location: 'Hà Nội',
      estimatedValue: 50000,
      targetApr: 12,
      utilizationRate: 0,
      usageStatus: 'IDLE',
      tokenizationStatus: 'DRAFT',
    },
  });
  tempDraftId = draft.id;

  // OPERATOR cannot log on unassigned vehicle; OWNER cannot log on admin's vehicle
  assert.equal(
    (
      await fetch(`${baseUrl}/api/v1/operation/records`, {
        method: 'POST',
        headers: { ...hdr(operator), 'Content-Type': 'application/json' },
        body: JSON.stringify({ asset_id: draft.id, mileage: 10, revenue: 100, cost: 20 }),
      })
    ).status,
    403
  );
  assert.equal(
    (
      await fetch(`${baseUrl}/api/v1/operation/records`, {
        method: 'POST',
        headers: { ...hdr(owner), 'Content-Type': 'application/json' },
        body: JSON.stringify({ asset_id: draft.id, mileage: 10, revenue: 100, cost: 20 }),
      })
    ).status,
    403
  );

  // 6. /marketplace/assets/:id: DRAFT blocked for Guest/Investor/Other Owner; allowed for ADMIN
  assert.equal((await fetch(`${baseUrl}/api/v1/marketplace/assets/${draft.id}`)).status, 403);
  assert.equal((await fetch(`${baseUrl}/api/v1/marketplace/assets/${draft.id}`, { headers: hdr(investor) })).status, 403);
  assert.equal((await fetch(`${baseUrl}/api/v1/marketplace/assets/${draft.id}`, { headers: hdr(owner) })).status, 403);
  assert.equal((await fetch(`${baseUrl}/api/v1/marketplace/assets/${draft.id}`, { headers: hdr(admin) })).status, 200);

  // Public tokenized detail masks owner.email, VIN, doc fileUrl, other investor fullName
  const tokAsset = await prisma.asset.findFirst({ where: { tokenizationStatus: 'TOKENIZED' } });
  const pubDetail = await (await fetch(`${baseUrl}/api/v1/marketplace/assets/${tokAsset.id}`)).json();
  assert.equal(pubDetail.canInvest, false);
  assert.equal(pubDetail.canViewPrivate, false);
  assert.equal(pubDetail.asset.owner.email, undefined);
  assert.ok(pubDetail.asset.chassisNumber.startsWith('***'));
  for (const tk of pubDetail.asset.tokens) {
    assert.equal(tk.myHolding, null, 'Guest must have myHolding=null');
    for (const h of tk.holdings) {
      assert.equal(h.investor.id, undefined, 'Guest must not see other investors IDs');
    }
  }
  for (const d of pubDetail.asset.documents) {
    assert.equal(d.fileUrl, undefined, 'Internal document fileUrl must be hidden for guests');
  }

  // /marketplace/invest blocked for OWNER & OPERATOR
  assert.equal(
    (
      await fetch(`${baseUrl}/api/v1/marketplace/invest`, {
        method: 'POST',
        headers: { ...hdr(owner), 'Content-Type': 'application/json' },
        body: JSON.stringify({ asset_id: tokAsset.id, share_amount: 1 }),
      })
    ).status,
    403
  );
  assert.equal(
    (
      await fetch(`${baseUrl}/api/v1/marketplace/invest`, {
        method: 'POST',
        headers: { ...hdr(operator), 'Content-Type': 'application/json' },
        body: JSON.stringify({ asset_id: tokAsset.id, share_amount: 1 }),
      })
    ).status,
    403
  );

  // 7. /marketplace/transactions: anonymized for guest, blocked for OPERATOR, unmasked for ADMIN
  const guestTxs = await (await fetch(`${baseUrl}/api/v1/marketplace/transactions`)).json();
  assert.equal(guestTxs.piiMasked, true);
  for (const tx of guestTxs.transactions) {
    if (tx.toUser) {
      assert.ok(tx.toUser.fullName.startsWith('0x') || tx.toUser.fullName.includes('***'));
    }
  }
  assert.equal((await fetch(`${baseUrl}/api/v1/marketplace/transactions`, { headers: hdr(operator) })).status, 403);
  const admTxs = await (await fetch(`${baseUrl}/api/v1/marketplace/transactions`, { headers: hdr(admin) })).json();
  assert.equal(admTxs.piiMasked, false);

  console.log('PASS: Full 13-page RBAC matrix verified across backend routes.');
} finally {
  if (tempDraftId) {
    await prisma.asset.delete({ where: { id: tempDraftId } }).catch(() => {});
  }
  server.close();
  await prisma.$disconnect();
}
