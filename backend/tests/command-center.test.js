import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import { prisma } from '../src/config/prisma.js';

const JWT_SECRET = process.env.JWT_SECRET || 'carflow_rwa_super_secret_jwt_key_change_in_prod_2026';

const server = app.listen(0);
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

try {
  // 1. Unauthenticated caller: PII must be masked, utilization <= 100%, priority sorting active
  const anonRes = await fetch(`${baseUrl}/api/v1/analytics/command-center`);
  assert.equal(anonRes.status, 200);
  const anonBody = await anonRes.json();

  assert.equal(anonBody.success, true);
  assert.equal(anonBody.piiMasked, true, 'Anonymous request must flag piiMasked=true');
  assert.equal(anonBody.trendSeries.length, 8, 'Expected 8 monthly buckets');

  for (const pt of anonBody.trendSeries) {
    assert.ok(pt.utilizationPct >= 0 && pt.utilizationPct <= 100, 'Utilization must stay in 0..100%');
    assert.ok(typeof pt.monthVi === 'string' && pt.monthVi.startsWith('Th'), 'Expected Vietnamese month label');
  }

  for (const u of anonBody.complianceQueue) {
    assert.ok(u.fullName.includes('***'), `Expected masked complianceQueue name, got: ${u.fullName}`);
    assert.equal(u.passwordHash, undefined, 'passwordHash must never be exposed');
  }

  for (const act of anonBody.recentActivity) {
    assert.ok(
      act.actor === 'Investor' || act.actor.includes('***'),
      `Expected masked recentActivity actor, got: ${act.actor}`
    );
  }

  const kycRank = { PENDING: 0, UNVERIFIED: 1, VERIFIED: 2 };
  for (let i = 1; i < anonBody.complianceQueue.length; i++) {
    const prev = kycRank[anonBody.complianceQueue[i - 1].kycStatus] ?? 9;
    const curr = kycRank[anonBody.complianceQueue[i].kycStatus] ?? 9;
    assert.ok(prev <= curr, 'complianceQueue must prioritize PENDING/UNVERIFIED before VERIFIED');
  }

  // 2. Non-ADMIN caller (INVESTOR): PII must still be masked
  const investorToken = jwt.sign({ userId: 'test-investor', role: 'INVESTOR' }, JWT_SECRET, {
    expiresIn: '5m',
  });
  const invRes = await fetch(`${baseUrl}/api/v1/analytics/command-center`, {
    headers: { Authorization: `Bearer ${investorToken}` },
  });
  const invBody = await invRes.json();
  assert.equal(invBody.piiMasked, true, 'Non-admin JWT must keep PII masked');

  // 3. ADMIN caller: full PII names returned
  const adminToken = jwt.sign({ userId: 'test-admin', role: 'ADMIN' }, JWT_SECRET, {
    expiresIn: '5m',
  });
  const adminRes = await fetch(`${baseUrl}/api/v1/analytics/command-center`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const adminBody = await adminRes.json();
  assert.equal(adminBody.piiMasked, false, 'ADMIN JWT must receive unmasked PII');
  if (adminBody.complianceQueue.length > 0) {
    assert.ok(
      !adminBody.complianceQueue[0].fullName.includes('***'),
      'ADMIN must see full user name in complianceQueue'
    );
  }

  console.log('PASS: command-center API masking, bounds, and queue ordering checks succeeded.');
} finally {
  server.close();
  await prisma.$disconnect();
}
