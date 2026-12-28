import assert from 'node:assert/strict';
import app from '../src/app.js';
import { prisma } from '../src/config/prisma.js';

const server = app.listen(0);
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

let tempDraftId = null;

try {
  const owner = await prisma.user.findFirst({
    where: { role: { roleName: 'OWNER' } },
  });
  assert.ok(owner, 'Seeded OWNER user must exist');

  // Insert a temporary DRAFT vehicle to prove it NEVER leaks onto the public Marketplace
  const draftAsset = await prisma.asset.create({
    data: {
      assetCode: `CF-TEST-DRAFT-${Date.now()}`,
      ownerId: owner.id,
      vehicleName: 'Draft Internal Test Van',
      vehicleSegment: 'Commercial',
      licensePlate: `99Z-${String(Date.now()).slice(-5)}`,
      chassisNumber: `VIN-DRAFT-${Date.now()}`,
      manufactureYear: 2026,
      location: 'Hà Nội',
      estimatedValue: 35000,
      targetApr: 11.5,
      utilizationRate: 0,
      usageStatus: 'IDLE',
      tokenizationStatus: 'DRAFT',
    },
  });
  tempDraftId = draftAsset.id;

  const res = await fetch(`${baseUrl}/api/v1/marketplace/assets`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.ok(body.assets.length > 0, 'Expected tokenized assets on Marketplace');

  for (const a of body.assets) {
    assert.equal(a.tokenizationStatus, 'TOKENIZED', 'Public Marketplace must only expose TOKENIZED vehicles');
    assert.notEqual(a.id, tempDraftId, 'DRAFT vehicle must never appear on public Marketplace');
    assert.equal(a.ownerId, undefined, 'ownerId must not be exposed');
    assert.equal(a.chassisNumber, undefined, 'chassisNumber must not be exposed in public list');
    assert.equal(a.engineNumber, undefined, 'engineNumber must not be exposed in public list');
    assert.equal(a.documents, undefined, 'internal documents array must not be exposed in public list');

    for (const tk of a.tokens) {
      assert.equal(tk.holdings, undefined, 'per-investor holdings array must not be exposed');
      assert.equal(typeof tk.investorCount, 'number', 'investorCount summary integer must be present');
    }
  }

  // Segment filter check
  const evRes = await fetch(`${baseUrl}/api/v1/marketplace/assets?segment=EV`);
  const evBody = await evRes.json();
  for (const a of evBody.assets) {
    assert.equal(a.vehicleSegment.toUpperCase(), 'EV');
  }

  console.log('PASS: Marketplace API filters out non-TOKENIZED vehicles and strips sensitive investor/asset fields.');
} finally {
  if (tempDraftId) {
    await prisma.asset.delete({ where: { id: tempDraftId } }).catch(() => {});
  }
  server.close();
  await prisma.$disconnect();
}
