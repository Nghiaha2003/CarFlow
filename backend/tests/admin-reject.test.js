import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { signToken } from '../src/middleware/auth.middleware.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.resolve(__dirname, '../uploads');

const server = app.listen(0);
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

let tempAssetId = null;
const uploadedPaths = [];

try {
  const users = await prisma.user.findMany({ include: { role: true } });
  const admin = users.find((u) => u.role.roleName === 'ADMIN');
  const owner = users.find((u) => u.role.roleName === 'OWNER');
  const investor = users.find((u) => u.role.roleName === 'INVESTOR');
  assert.ok(admin && owner && investor, 'Seeded ADMIN, OWNER, and INVESTOR users must exist');

  const hdr = (u) => ({
    Authorization: `Bearer ${signToken(u)}`,
    'Content-Type': 'application/json',
  });
  const authOnly = (u) => ({
    Authorization: `Bearer ${signToken(u)}`,
  });

  const suffix = Date.now().toString().slice(-6);

  // 1a. OWNER creating vehicle without legal documents must fail with 400 LEGAL_DOCUMENTS_REQUIRED
  const noDocOwnerRes = await fetch(`${baseUrl}/api/v1/assets`, {
    method: 'POST',
    headers: hdr(owner),
    body: JSON.stringify({
      vehicle_name: 'No Doc Owner EV',
      vehicle_segment: 'EV',
      license_plate: `51N-${suffix}`,
      chassis_number: `NODOCOWN${suffix}`,
      estimated_value: 50000,
    }),
  });
  const noDocOwnerBody = await noDocOwnerRes.json();
  assert.equal(noDocOwnerRes.status, 400);
  assert.equal(noDocOwnerBody.code, 'LEGAL_DOCUMENTS_REQUIRED');

  // 1b. ADMIN creating vehicle without legal documents must ALSO fail with 400 LEGAL_DOCUMENTS_REQUIRED
  const noDocAdminRes = await fetch(`${baseUrl}/api/v1/assets`, {
    method: 'POST',
    headers: hdr(admin),
    body: JSON.stringify({
      vehicle_name: 'No Doc Admin EV',
      vehicle_segment: 'EV',
      license_plate: `51M-${suffix}`,
      chassis_number: `NODOCADM${suffix}`,
      estimated_value: 50000,
    }),
  });
  const noDocAdminBody = await noDocAdminRes.json();
  assert.equal(noDocAdminRes.status, 400);
  assert.equal(noDocAdminBody.code, 'LEGAL_DOCUMENTS_REQUIRED');

  // 1c. OWNER creates a temporary vehicle dossier WITH mandatory multipart legal document
  const formData = new FormData();
  formData.append('vehicle_name', 'Test Reject Flow EV');
  formData.append('vehicle_segment', 'EV');
  formData.append('manufacture_year', '2026');
  formData.append('location', 'TP. Hồ Chí Minh');
  formData.append('license_plate', `51T-${suffix}`);
  formData.append('chassis_number', `TESTREJVIN${suffix}`);
  formData.append('estimated_value', '50000');
  formData.append('target_apr', '12.5');
  formData.append('document_types', JSON.stringify(['registration']));
  formData.append(
    'documents',
    new Blob([JSON.stringify({ plate: `51T-${suffix}`, vin: `TESTREJVIN${suffix}` })], {
      type: 'application/json',
    }),
    'cavet_test.json'
  );

  const createRes = await fetch(`${baseUrl}/api/v1/assets`, {
    method: 'POST',
    headers: authOnly(owner),
    body: formData,
  });
  const createBody = await createRes.json();
  assert.equal(createRes.status, 201, `Create asset failed: ${JSON.stringify(createBody)}`);
  assert.equal(createBody.data.document_count, 1);
  assert.ok(createBody.data.documents[0].ipfsCid.startsWith('b'), 'CIDv1 must start with b');
  assert.ok(createBody.data.documents[0].documentHash.startsWith('0x'), 'SHA-256 hash must start with 0x');
  tempAssetId = createBody.data.asset_id;
  for (const d of createBody.data.documents) {
    if (d.fileUrl?.startsWith('/uploads/')) {
      uploadedPaths.push(path.resolve(__dirname, `..${d.fileUrl}`));
    }
  }

  // 1d. Duplicate license plate with attached file returns 409 and leaves NO orphan upload on disk
  const uploadsBefore = fs.existsSync(uploadDir) ? fs.readdirSync(uploadDir).sort() : [];
  const dupForm = new FormData();
  dupForm.append('vehicle_name', 'Duplicate Plate EV');
  dupForm.append('vehicle_segment', 'EV');
  dupForm.append('license_plate', `51T-${suffix}`);
  dupForm.append('chassis_number', `DUPVIN${suffix}`);
  dupForm.append('estimated_value', '50000');
  dupForm.append('documents', new Blob(['dup'], { type: 'text/plain' }), 'dup_proof.txt');

  const dupRes = await fetch(`${baseUrl}/api/v1/assets`, {
    method: 'POST',
    headers: authOnly(owner),
    body: dupForm,
  });
  assert.equal(dupRes.status, 409);
  const uploadsAfter = fs.existsSync(uploadDir) ? fs.readdirSync(uploadDir).sort() : [];
  assert.deepEqual(uploadsAfter, uploadsBefore, 'Rejected duplicate upload must not leave orphan files');

  // 2. ADMIN rejecting without reason must fail with 400 REJECTION_REASON_REQUIRED
  const emptyRejectRes = await fetch(`${baseUrl}/api/v1/admin/tokenization/approve`, {
    method: 'POST',
    headers: hdr(admin),
    body: JSON.stringify({
      asset_id: tempAssetId,
      decision: 'REJECT',
      review_note: '    ',
    }),
  });
  const emptyRejectBody = await emptyRejectRes.json();
  assert.equal(emptyRejectRes.status, 400);
  assert.equal(emptyRejectBody.code, 'REJECTION_REASON_REQUIRED');

  // 3. ADMIN rejecting with mandatory reason persists REJECTED + reviewNote + auditLog
  const reason = 'Thiếu giấy đăng kiểm và ảnh cà-vẹt mờ không rõ số khung.';
  const rejectRes = await fetch(`${baseUrl}/api/v1/admin/tokenization/approve`, {
    method: 'POST',
    headers: hdr(admin),
    body: JSON.stringify({
      asset_id: tempAssetId,
      decision: 'REJECT',
      review_note: reason,
    }),
  });
  const rejectBody = await rejectRes.json();
  assert.equal(rejectRes.status, 200, `Reject failed: ${JSON.stringify(rejectBody)}`);
  assert.equal(rejectBody.data.status, 'REJECTED');
  assert.equal(rejectBody.data.review_note, reason);

  const auditEntry = await prisma.auditLog.findFirst({
    where: { entityId: tempAssetId, action: 'REJECT_TOKENIZATION_REQUEST' },
  });
  assert.ok(auditEntry, 'REJECT_TOKENIZATION_REQUEST audit log must be recorded');
  assert.ok(auditEntry.newValue.includes(reason), 'Audit log must include the rejection reason');

  // 4. Verify rejection reason visible in /admin/overview (ADMIN)
  const overviewRes = await fetch(`${baseUrl}/api/v1/admin/overview`, { headers: hdr(admin) });
  const overviewBody = await overviewRes.json();
  assert.equal(overviewRes.status, 200);
  const overviewAsset = overviewBody.assets.find((a) => a.id === tempAssetId);
  assert.ok(overviewAsset, 'Rejected asset must exist in /admin/overview');
  assert.equal(overviewAsset.tokenizationStatus, 'REJECTED');
  assert.equal(overviewAsset.tokenizationRequests[0].reviewNote, reason);
  assert.ok(overviewAsset.tokenizationRequests[0].reviewer?.fullName, 'Reviewer name must be included');

  // 5. Verify rejection reason visible in /assets/my (OWNER)
  const myRes = await fetch(`${baseUrl}/api/v1/assets/my`, { headers: hdr(owner) });
  const myBody = await myRes.json();
  assert.equal(myRes.status, 200);
  const myAsset = myBody.assets.find((a) => a.id === tempAssetId);
  assert.ok(myAsset, 'Rejected asset must exist in /assets/my for owner');
  assert.equal(myAsset.tokenizationStatus, 'REJECTED');
  assert.equal(myAsset.tokenizationRequests[0].reviewNote, reason);
  assert.ok(myAsset.tokenizationRequests[0].reviewer?.fullName, 'Reviewer name must be included for owner');

  // 6. Verify /marketplace/assets/:id exposes reason to OWNER/ADMIN, stays 403 for INVESTOR
  const detailOwnerRes = await fetch(`${baseUrl}/api/v1/marketplace/assets/${tempAssetId}`, {
    headers: hdr(owner),
  });
  const detailOwnerBody = await detailOwnerRes.json();
  assert.equal(detailOwnerRes.status, 200);
  assert.equal(detailOwnerBody.asset.tokenizationRequests[0].reviewNote, reason);

  const detailAdminRes = await fetch(`${baseUrl}/api/v1/marketplace/assets/${tempAssetId}`, {
    headers: hdr(admin),
  });
  assert.equal(detailAdminRes.status, 200);

  const detailInvestorRes = await fetch(`${baseUrl}/api/v1/marketplace/assets/${tempAssetId}`, {
    headers: hdr(investor),
  });
  assert.equal(detailInvestorRes.status, 403);

  // 7. Verify Command Center pipeline includes rejectionReason for OWNER and ADMIN
  const ccOwner = await (
    await fetch(`${baseUrl}/api/v1/analytics/command-center`, { headers: hdr(owner) })
  ).json();
  const ccOwnerItem = ccOwner.tokenizationPipeline.find((a) => a.id === tempAssetId);
  assert.ok(ccOwnerItem, 'Rejected asset must appear in owner command-center pipeline');
  assert.equal(ccOwnerItem.rejectionReason, reason);

  const ccAdmin = await (
    await fetch(`${baseUrl}/api/v1/analytics/command-center`, { headers: hdr(admin) })
  ).json();
  const ccAdminItem = ccAdmin.tokenizationPipeline.find((a) => a.id === tempAssetId);
  assert.ok(ccAdminItem, 'Rejected asset must appear in admin command-center pipeline');
  assert.equal(ccAdminItem.rejectionReason, reason);

  // 8. Cannot reject an already-tokenized asset
  const tokenizedAsset = await prisma.asset.findFirst({
    where: { tokenizationStatus: 'TOKENIZED', tokens: { some: {} } },
  });
  if (tokenizedAsset) {
    const rejectTokRes = await fetch(`${baseUrl}/api/v1/admin/tokenization/approve`, {
      method: 'POST',
      headers: hdr(admin),
      body: JSON.stringify({
        asset_id: tokenizedAsset.id,
        decision: 'REJECT',
        review_note: 'Should fail on tokenized asset',
      }),
    });
    assert.equal(rejectTokRes.status, 409);
  }

  // 9. OWNER resubmits rejected vehicle -> back to PENDING_REVIEW
  const resubmitInvestorRes = await fetch(`${baseUrl}/api/v1/assets/${tempAssetId}/resubmit`, {
    method: 'POST',
    headers: hdr(investor),
    body: JSON.stringify({}),
  });
  assert.equal(resubmitInvestorRes.status, 403);

  const resubmitRes = await fetch(`${baseUrl}/api/v1/assets/${tempAssetId}/resubmit`, {
    method: 'POST',
    headers: hdr(owner),
    body: JSON.stringify({ request_note: 'Đã bổ sung giấy đăng kiểm rõ nét.' }),
  });
  const resubmitBody = await resubmitRes.json();
  assert.equal(resubmitRes.status, 200, `Resubmit failed: ${JSON.stringify(resubmitBody)}`);
  assert.equal(resubmitBody.data.status, 'PENDING_REVIEW');

  // Cannot resubmit again while PENDING_REVIEW
  const resubmitAgainRes = await fetch(`${baseUrl}/api/v1/assets/${tempAssetId}/resubmit`, {
    method: 'POST',
    headers: hdr(owner),
    body: JSON.stringify({}),
  });
  assert.equal(resubmitAgainRes.status, 400);

  console.log('ALL admin-reject.test.js assertions passed (including mandatory legal document upload)!');
} finally {
  for (const fp of uploadedPaths) {
    if (fs.existsSync(fp)) fs.unlinkSync(fp);
  }
  if (tempAssetId) {
    await prisma.auditLog.deleteMany({ where: { entityId: tempAssetId } });
    await prisma.tokenizationRequest.deleteMany({ where: { assetId: tempAssetId } });
    await prisma.assetDocument.deleteMany({ where: { assetId: tempAssetId } });
    await prisma.asset.deleteMany({ where: { id: tempAssetId } });
  }
  await prisma.$disconnect();
  server.close();
}
