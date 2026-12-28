import assert from 'node:assert/strict';
import app from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { signToken } from '../src/middleware/auth.middleware.js';

const server = app.listen(0);
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

try {
  const users = await prisma.user.findMany({ include: { role: true } });
  const adminUser = users.find((u) => u.role.roleName === 'ADMIN');
  const ownerUser = users.find((u) => u.role.roleName === 'OWNER');
  const investorUser = users.find((u) => u.role.roleName === 'INVESTOR');
  const operatorUser = users.find((u) => u.role.roleName === 'OPERATOR');

  assert.ok(adminUser && ownerUser && investorUser, 'Seeded ADMIN, OWNER, INVESTOR users must exist');

  // 1. Guest (unauthenticated): only Recent Activity visible (wallet/masked actor); Compliance Queue & Pipeline hidden
  const guestRes = await fetch(`${baseUrl}/api/v1/analytics/command-center`);
  assert.equal(guestRes.status, 200);
  const guestBody = await guestRes.json();

  assert.equal(guestBody.viewerRole, 'GUEST');
  assert.deepEqual(guestBody.visibility, {
    showComplianceQueue: false,
    showTokenizationPipeline: false,
    showRecentActivity: true,
  });
  assert.equal(guestBody.complianceQueue.length, 0, 'Guest must never receive complianceQueue');
  assert.equal(guestBody.tokenizationPipeline.length, 0, 'Guest must never receive tokenizationPipeline');
  for (const act of guestBody.recentActivity) {
    assert.ok(
      act.actor.startsWith('0x') || act.actor.includes('***'),
      `Guest recentActivity actor must be wallet or masked, got: ${act.actor}`
    );
  }

  // 2. INVESTOR: same panel scoping as public investor view (only Recent Activity, no KYC queue, no pipeline)
  const invRes = await fetch(`${baseUrl}/api/v1/analytics/command-center`, {
    headers: { Authorization: `Bearer ${signToken(investorUser)}` },
  });
  const invBody = await invRes.json();
  assert.equal(invBody.viewerRole, 'INVESTOR');
  assert.equal(invBody.visibility.showComplianceQueue, false);
  assert.equal(invBody.visibility.showTokenizationPipeline, false);
  assert.equal(invBody.visibility.showRecentActivity, true);
  assert.equal(invBody.complianceQueue.length, 0);
  assert.equal(invBody.tokenizationPipeline.length, 0);

  // 3. OWNER: sees own Tokenization Pipeline + Recent Activity (masked/wallet actors), NO Compliance Queue
  const ownerAssets = await prisma.asset.findMany({
    where: { ownerId: ownerUser.id },
    select: { id: true },
  });
  const ownerAssetIds = new Set(ownerAssets.map((a) => a.id));

  const ownerRes = await fetch(`${baseUrl}/api/v1/analytics/command-center`, {
    headers: { Authorization: `Bearer ${signToken(ownerUser)}` },
  });
  const ownerBody = await ownerRes.json();
  assert.equal(ownerBody.viewerRole, 'OWNER');
  assert.deepEqual(ownerBody.visibility, {
    showComplianceQueue: false,
    showTokenizationPipeline: true,
    showRecentActivity: true,
  });
  assert.equal(ownerBody.complianceQueue.length, 0, 'OWNER must never receive complianceQueue');
  for (const item of ownerBody.tokenizationPipeline) {
    assert.ok(ownerAssetIds.has(item.id), `OWNER pipeline item ${item.id} must belong to OWNER`);
  }
  for (const act of ownerBody.recentActivity) {
    assert.ok(
      act.actor.startsWith('0x') || act.actor.includes('***'),
      `OWNER recentActivity actor must not expose other users' real names, got: ${act.actor}`
    );
  }

  // 4. ADMIN: sees all 3 panels with prioritized KYC queue and full names
  const adminRes = await fetch(`${baseUrl}/api/v1/analytics/command-center`, {
    headers: { Authorization: `Bearer ${signToken(adminUser)}` },
  });
  const adminBody = await adminRes.json();
  assert.equal(adminBody.viewerRole, 'ADMIN');
  assert.deepEqual(adminBody.visibility, {
    showComplianceQueue: true,
    showTokenizationPipeline: true,
    showRecentActivity: true,
  });
  assert.ok(adminBody.complianceQueue.length > 0, 'ADMIN must receive complianceQueue');
  assert.ok(
    !adminBody.complianceQueue[0].fullName.includes('***'),
    'ADMIN must see full user name in complianceQueue'
  );

  // 5. OPERATOR (if present): receives zero Command Center feeds
  if (operatorUser) {
    const opRes = await fetch(`${baseUrl}/api/v1/analytics/command-center`, {
      headers: { Authorization: `Bearer ${signToken(operatorUser)}` },
    });
    const opBody = await opRes.json();
    assert.equal(opBody.viewerRole, 'OPERATOR');
    assert.equal(opBody.complianceQueue.length, 0);
    assert.equal(opBody.tokenizationPipeline.length, 0);
    assert.equal(opBody.recentActivity.length, 0);
  }

  console.log('PASS: RBAC Command Center panel scoping verified for GUEST, INVESTOR, OWNER, ADMIN, OPERATOR.');
} finally {
  server.close();
  await prisma.$disconnect();
}
