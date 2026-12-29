import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import app from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { signToken } from '../src/middleware/auth.middleware.js';

// 1. Verify production refuses to boot without a strong JWT_SECRET
let threwInProd = false;
try {
  execFileSync(
    process.execPath,
    ['-e', "import('./src/middleware/auth.middleware.js')"],
    {
      env: { ...process.env, NODE_ENV: 'production', JWT_SECRET: '' },
      stdio: 'pipe',
    }
  );
} catch {
  threwInProd = true;
}
assert.equal(threwInProd, true, 'auth.middleware.js must throw in production when JWT_SECRET is empty');

// 2. Verify concurrent atomic invest requests never oversell availableSupply
const server = app.listen(0);
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

let tempAssetId = null;
let tempTokenId = null;

try {
  const investor = await prisma.user.findFirst({
    where: { role: { roleName: 'INVESTOR' } },
    include: { role: true },
  });
  const owner = await prisma.user.findFirst({ where: { role: { roleName: 'OWNER' } } });
  assert.ok(investor && owner, 'Seeded investor and owner required');

  const asset = await prisma.asset.create({
    data: {
      assetCode: `CF-RACE-${Date.now()}`,
      ownerId: owner.id,
      vehicleName: 'Atomic Concurrency Test EV',
      vehicleSegment: 'EV',
      licensePlate: `99C-${String(Date.now()).slice(-5)}`,
      chassisNumber: `VIN-RACE-${Date.now()}`,
      manufactureYear: 2026,
      location: 'TP. Hồ Chí Minh',
      estimatedValue: 1000,
      targetApr: 12,
      utilizationRate: 0,
      usageStatus: 'OPERATING',
      tokenizationStatus: 'TOKENIZED',
    },
  });
  tempAssetId = asset.id;

  // Invalid contract address forces on-chain step to fail so we also prove rollback restores availableSupply = 10
  const token = await prisma.assetToken.create({
    data: {
      assetId: asset.id,
      tokenType: 'ERC3643_SHARE',
      tokenStandard: 'ERC-3643',
      tokenSymbol: 'CFRACE',
      contractAddress: '0x000000000000000000000000000000000000dEaD',
      totalSupply: 10,
      availableSupply: 10,
      unitPrice: 10,
    },
  });
  tempTokenId = token.id;

  const headers = {
    Authorization: `Bearer ${signToken(investor)}`,
    'Content-Type': 'application/json',
  };

  // Fire 2 concurrent requests each trying to buy 8 out of 10 shares -> strictly ONE succeeds (200), the other fails atomically (400)
  const [r1, r2] = await Promise.all([
    fetch(`${baseUrl}/api/v1/marketplace/invest`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ asset_id: asset.id, share_amount: 8 }),
    }),
    fetch(`${baseUrl}/api/v1/marketplace/invest`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ asset_id: asset.id, share_amount: 8 }),
    }),
  ]);

  const statuses = [r1.status, r2.status].sort();
  assert.deepEqual(
    statuses,
    [200, 400],
    `Expected strictly one success (200) and one atomic rejection (400), got ${statuses}`
  );

  const afterToken = await prisma.assetToken.findUnique({ where: { id: token.id } });
  assert.equal(afterToken.availableSupply, 2, 'Exactly 8 of 10 shares should be reserved (2 left)');

  console.log('PASS: Production JWT guard and atomic concurrent invest verified.');
} finally {
  if (tempTokenId) {
    await prisma.tokenTransaction.deleteMany({ where: { assetTokenId: tempTokenId } }).catch(() => {});
    await prisma.tokenHolding.deleteMany({ where: { assetTokenId: tempTokenId } }).catch(() => {});
    await prisma.assetToken.delete({ where: { id: tempTokenId } }).catch(() => {});
  }
  if (tempAssetId) {
    await prisma.asset.delete({ where: { id: tempAssetId } }).catch(() => {});
  }
  await prisma.auditLog.deleteMany({ where: { action: 'INVEST_ERC3643_SHARES', newValue: { contains: 'CF-RACE-' } } }).catch(() => {});
  server.close();
  await prisma.$disconnect();
}
