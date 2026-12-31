import { Router } from 'express';
import { ethers } from 'ethers';
import { prisma } from '../config/prisma.js';
import {
  authenticateJWT,
  authorizeRoles,
  getOptionalCaller,
  formatPublicActor,
  maskVin,
} from '../middleware/auth.middleware.js';
import {
  DEMO_WALLET_KEYS,
  getCoreContractInstances,
  getProvider,
  loadContractArtifact,
} from '../services/blockchain.service.js';
import { formatVnd, toVnd } from '../utils/currency.js';

const router = Router();

// API-07: GET /api/v1/marketplace/assets (Public Marketplace — strictly TOKENIZED vehicles, zero PII/holdings leak)
router.get('/marketplace/assets', async (req, res) => {
  try {
    const segment = (req.query.segment || 'ALL').trim();
    const search = (req.query.search || '').trim().toLowerCase();

    const rawAssets = await prisma.asset.findMany({
      where: { tokenizationStatus: 'TOKENIZED' },
      select: {
        id: true,
        assetCode: true,
        vehicleName: true,
        vehicleSegment: true,
        licensePlate: true,
        manufactureYear: true,
        location: true,
        estimatedValue: true,
        targetApr: true,
        utilizationRate: true,
        usageStatus: true,
        tokenizationStatus: true,
        imageUrl: true,
        createdAt: true,
        tokens: {
          select: {
            id: true,
            tokenSymbol: true,
            tokenStandard: true,
            contractAddress: true,
            vaultAddress: true,
            totalSupply: true,
            availableSupply: true,
            unitPrice: true,
            holdings: {
              where: { tokenBalance: { gt: 0 } },
              select: { id: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const sanitized = rawAssets.map((a) => ({
      ...a,
      tokens: a.tokens.map(({ holdings, ...tk }) => ({
        ...tk,
        investorCount: holdings.length,
      })),
    }));

    const filtered = sanitized.filter((a) => {
      if (segment !== 'ALL' && a.vehicleSegment.toLowerCase() !== segment.toLowerCase()) {
        return false;
      }
      if (search) {
        const hay = `${a.vehicleName} ${a.assetCode} ${a.licensePlate} ${a.location} ${a.tokens?.[0]?.contractAddress || ''} ${a.tokens?.[0]?.tokenSymbol || ''}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    return res.json({ success: true, assets: filtered });
  } catch (err) {
    console.error('[Marketplace GET /assets]', err);
    return res.status(500).json({ success: false, message: 'Không thể tải danh sách xe. Vui lòng thử lại.' });
  }
});

// GET /api/v1/marketplace/assets/:id (Detailed Asset & Financial Structure - Role & ownership scoped)
router.get('/marketplace/assets/:id', async (req, res) => {
  try {
    const caller = await getOptionalCaller(req);
    const isAdmin = caller.role === 'ADMIN';

    const rawAsset = await prisma.asset.findUnique({
      where: { id: req.params.id },
      include: {
        owner: { select: { id: true, fullName: true, email: true } },
        documents: true,
        tokenizationRequests: {
          include: { reviewer: { select: { id: true, fullName: true } } },
          orderBy: { requestedAt: 'desc' },
          take: 5,
        },
        tokens: {
          include: {
            holdings: {
              where: { tokenBalance: { gt: 0 } },
              include: { investor: { select: { id: true, fullName: true, walletAddress: true } } },
            },
            transactions: {
              include: {
                fromUser: { select: { id: true, fullName: true, walletAddress: true } },
                toUser: { select: { id: true, fullName: true, walletAddress: true } },
              },
              orderBy: { createdAt: 'desc' },
              take: 10,
            },
          },
        },
        operationRecords: {
          orderBy: { recordedAt: 'desc' },
          take: 8,
        },
      },
    });

    if (!rawAsset) {
      return res.status(404).json({ success: false, code: 'ASSET_NOT_FOUND', message: 'Không tìm thấy xe.' });
    }

    const isOwner = Boolean(caller.id && rawAsset.ownerId === caller.id);
    const canViewPrivate = isAdmin || isOwner;

    if (rawAsset.tokenizationStatus !== 'TOKENIZED' && !canViewPrivate) {
      return res.status(403).json({
        success: false,
        code: 'ASSET_NOT_PUBLIC',
        message: 'Hồ sơ xe chưa được duyệt mở bán công khai. Chỉ Quản trị viên hoặc Chủ xe mới được xem.',
      });
    }

    const sanitizedAsset = {
      ...rawAsset,
      ownerId: canViewPrivate ? rawAsset.ownerId : undefined,
      chassisNumber: canViewPrivate ? rawAsset.chassisNumber : maskVin(rawAsset.chassisNumber),
      engineNumber: canViewPrivate ? rawAsset.engineNumber : undefined,
      owner: canViewPrivate
        ? rawAsset.owner
        : { fullName: rawAsset.owner?.fullName || 'CarFlow Fleet Owner' },
      documents: rawAsset.documents.map((doc) => ({
        id: doc.id,
        documentType: doc.documentType,
        fileName: doc.fileName,
        ipfsCid: doc.ipfsCid,
        documentHash: doc.documentHash,
        verificationStatus: doc.verificationStatus,
        uploadedAt: doc.uploadedAt,
        ...(canViewPrivate ? { fileUrl: doc.fileUrl } : {}),
      })),
      tokenizationRequests: canViewPrivate ? rawAsset.tokenizationRequests : undefined,
      tokens: rawAsset.tokens.map((tk) => {
        const myHoldingRecord = caller.id
          ? tk.holdings.find((h) => h.investor?.id === caller.id)
          : null;
        return {
          ...tk,
          investorCount: tk.holdings.length,
          myHolding:
            myHoldingRecord && myHoldingRecord.tokenBalance > 0
              ? { tokenBalance: myHoldingRecord.tokenBalance, claimedYield: myHoldingRecord.claimedYield }
              : null,
          holdings: isAdmin
            ? tk.holdings
            : tk.holdings.map((h) => ({
                id: h.id,
                investor: {
                  id: h.investor?.id === caller.id ? h.investor.id : undefined,
                  fullName: h.investor?.id === caller.id ? h.investor.fullName : formatPublicActor(h.investor),
                  walletAddress: formatPublicActor(h.investor),
                },
                tokenBalance: h.tokenBalance,
              })),
          transactions: tk.transactions.map((tx) => ({
            ...tx,
            fromUser: isAdmin ? tx.fromUser : tx.fromUser ? { fullName: formatPublicActor(tx.fromUser) } : null,
            toUser: isAdmin ? tx.toUser : tx.toUser ? { fullName: formatPublicActor(tx.toUser) } : null,
          })),
        };
      }),
    };

    let onchainInfo = null;
    if (rawAsset.tokenizationStatus === 'TOKENIZED') {
      try {
        const { vehicleRegistry } = await getCoreContractInstances();
        const info = await vehicleRegistry.getVehicleInfo(rawAsset.assetCode);
        onchainInfo = {
          assetId: info.assetId,
          vin: canViewPrivate ? info.vin : maskVin(info.vin),
          licensePlate: info.licensePlate,
          ipfsMetadataHash: info.ipfsMetadataHash,
          registeredAt: Number(info.registeredAt),
        };
      } catch {
        onchainInfo = null;
      }
    }

    return res.json({
      success: true,
      viewerRole: caller.role || 'GUEST',
      canInvest: caller.role === 'INVESTOR' || isAdmin,
      canViewPrivate,
      asset: sanitizedAsset,
      onchainInfo,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// API-08: POST /api/v1/marketplace/invest (Buy ERC-3643 Vehicle Shares — INVESTOR or ADMIN only)
router.post('/marketplace/invest', authenticateJWT, authorizeRoles('INVESTOR', 'ADMIN'), async (req, res) => {
  try {
    const assetId = req.body.asset_id || req.body.assetId;
    const shareAmount = Math.floor(Number(req.body.share_amount ?? req.body.shareAmount ?? 0));

    if (!assetId || shareAmount <= 0) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_SHARE_AMOUNT',
        message: 'Số lượng cổ phần đầu tư phải là số nguyên dương.',
      });
    }

    const investor = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!investor.walletAddress || !ethers.isAddress(investor.walletAddress)) {
      return res.status(400).json({
        success: false,
        code: 'WALLET_REQUIRED',
        message: 'Vui lòng liên kết địa chỉ ví Web3 trong mục Tài khoản & KYC trước khi đầu tư.',
      });
    }

    if (investor.kycStatus !== 'VERIFIED') {
      return res.status(403).json({
        success: false,
        code: 'ERC3643_KYC_NOT_VERIFIED',
        message: 'Từ chối bởi chuẩn tuân thủ ERC-3643: Ví của bạn chưa được xác thực KYC ONCHAINID.',
      });
    }

    const asset = await prisma.asset.findUnique({
      where: { id: assetId },
      include: { tokens: true },
    });
    const tokenRecord = asset?.tokens?.[0];
    if (!asset || !tokenRecord || asset.tokenizationStatus !== 'TOKENIZED') {
      return res.status(400).json({
        success: false,
        code: 'ASSET_NOT_TOKENIZED',
        message: 'Phương tiện này chưa mở bán cổ phần trên chuỗi khối.',
      });
    }

    if (shareAmount > tokenRecord.availableSupply) {
      return res.status(400).json({
        success: false,
        code: 'INSUFFICIENT_AVAILABLE_SHARES',
        message: `Chỉ còn ${tokenRecord.availableSupply.toLocaleString()} cổ phần khả dụng để mua.`,
      });
    }

    // Atomically reserve availableSupply to prevent double-selling under concurrent requests
    const reserved = await prisma.assetToken.updateMany({
      where: {
        id: tokenRecord.id,
        availableSupply: { gte: shareAmount },
      },
      data: {
        availableSupply: { decrement: shareAmount },
      },
    });
    if (reserved.count === 0) {
      return res.status(400).json({
        success: false,
        code: 'INSUFFICIENT_AVAILABLE_SHARES',
        message: 'Số lượng cổ phần khả dụng vừa thay đổi và không còn đủ để mua.',
      });
    }

    let receipt;
    try {
      const { admin, identityRegistry } = await getCoreContractInstances();
      const isVerifiedOnchain = await identityRegistry.isVerified(investor.walletAddress);
      if (!isVerifiedOnchain) {
        await (
          await identityRegistry.registerIdentity(investor.walletAddress, ethers.id(`KYC_${investor.id}`))
        ).wait();
      }
      const shareArt = loadContractArtifact('VehicleShareToken');
      const shareContract = new ethers.Contract(tokenRecord.contractAddress, shareArt.abi, admin);
      const tx = await shareContract.transfer(investor.walletAddress, BigInt(shareAmount));
      receipt = await tx.wait();
    } catch (chainErr) {
      await prisma.assetToken.update({
        where: { id: tokenRecord.id },
        data: { availableSupply: { increment: shareAmount } },
      });
      console.error('[Marketplace invest chain error]', chainErr);
      return res.status(502).json({
        success: false,
        code: 'ONCHAIN_TRANSFER_FAILED',
        message: 'Giao dịch trên chuỗi khối thất bại nên cổ phần đã được hoàn lại. Vui lòng thử lại.',
      });
    }

    const totalCost = shareAmount * tokenRecord.unitPrice;

    const txRecord = await prisma.$transaction(async (tx) => {
      await tx.tokenHolding.upsert({
        where: {
          investorId_assetTokenId: {
            investorId: investor.id,
            assetTokenId: tokenRecord.id,
          },
        },
        update: { tokenBalance: { increment: shareAmount } },
        create: {
          investorId: investor.id,
          assetTokenId: tokenRecord.id,
          tokenBalance: shareAmount,
        },
      });

      const createdTx = await tx.tokenTransaction.create({
        data: {
          assetTokenId: tokenRecord.id,
          fromUserId: null,
          toUserId: investor.id,
          transactionType: 'buy',
          tokenAmount: shareAmount,
          unitPrice: tokenRecord.unitPrice,
          totalValue: totalCost,
          blockchainTxHash: req.body.client_tx_hash || receipt.hash,
          transactionStatus: 'success',
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: investor.id,
          action: 'INVEST_ERC3643_SHARES',
          entityType: 'transaction',
          entityId: createdTx.id,
          newValue: JSON.stringify({
            assetCode: asset.assetCode,
            shareAmount,
            totalCost,
            txHash: receipt.hash,
          }),
        },
      });

      return createdTx;
    });

    return res.status(200).json({
      success: true,
      message: `Đầu tư thành công ${shareAmount.toLocaleString('vi-VN')} cổ phần ${tokenRecord.tokenSymbol} (${formatVnd(totalCost)}) trên mạng EVM!`,
      data: {
        transaction_id: txRecord.id,
        blockchain_tx_hash: receipt.hash,
        shares_purchased: shareAmount,
        total_paid_usd: totalCost,
        total_paid_vnd: toVnd(totalCost),
      },
    });
  } catch (err) {
    console.error('[Marketplace POST /invest]', err);
    return res.status(500).json({
      success: false,
      code: 'INVESTMENT_TX_FAILED',
      message: 'Không thể hoàn tất giao dịch đầu tư do lỗi hệ thống. Vui lòng thử lại.',
    });
  }
});

// POST /api/v1/marketplace/transfer (Secondary Peer-to-Peer ERC-3643 Compliant Transfer)
router.post('/marketplace/transfer', authenticateJWT, authorizeRoles('INVESTOR', 'OWNER', 'ADMIN'), async (req, res) => {
  try {
    const { assetTokenId, recipientEmailOrWallet, shareAmount } = req.body;
    const qty = Math.floor(Number(shareAmount || 0));
    if (!assetTokenId || !recipientEmailOrWallet || qty <= 0) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ người nhận và số cổ phần (> 0).' });
    }

    const sender = await prisma.user.findUnique({ where: { id: req.user.id } });
    const recipient = await prisma.user.findFirst({
      where: {
        OR: [
          { email: recipientEmailOrWallet.trim().toLowerCase() },
          { walletAddress: recipientEmailOrWallet.trim() },
        ],
      },
    });

    if (!recipient || !recipient.walletAddress) {
      return res.status(404).json({
        success: false,
        code: 'RECIPIENT_NOT_FOUND',
        message: 'Không tìm thấy tài khoản người nhận hoặc người nhận chưa liên kết ví Web3.',
      });
    }

    if (recipient.id === sender.id) {
      return res.status(400).json({ success: false, message: 'Không thể tự chuyển nhượng cho chính mình.' });
    }

    const holding = await prisma.tokenHolding.findUnique({
      where: {
        investorId_assetTokenId: {
          investorId: sender.id,
          assetTokenId,
        },
      },
      include: { assetToken: { include: { asset: true } } },
    });

    if (!holding || holding.tokenBalance < qty) {
      return res.status(400).json({
        success: false,
        message: `Số dư cổ phần của bạn không đủ (Hiện có: ${holding?.tokenBalance || 0}).`,
      });
    }

    // Atomically reserve sender tokenBalance to prevent double-transfer under concurrent requests
    const reserved = await prisma.tokenHolding.updateMany({
      where: {
        id: holding.id,
        tokenBalance: { gte: qty },
      },
      data: {
        tokenBalance: { decrement: qty },
      },
    });
    if (reserved.count === 0) {
      return res.status(400).json({
        success: false,
        code: 'INSUFFICIENT_BALANCE',
        message: 'Số dư cổ phần của bạn không đủ để thực hiện chuyển nhượng.',
      });
    }

    let receipt;
    try {
      await getCoreContractInstances();
      const provider = getProvider();
      const shareArt = loadContractArtifact('VehicleShareToken');
      const senderPk = DEMO_WALLET_KEYS[(sender.walletAddress || '').toLowerCase()];
      if (senderPk) {
        const senderSigner = new ethers.Wallet(senderPk, provider);
        const shareAsSender = new ethers.Contract(holding.assetToken.contractAddress, shareArt.abi, senderSigner);
        const tx = await shareAsSender.transfer(recipient.walletAddress, BigInt(qty));
        receipt = await tx.wait();
      } else {
        const { admin } = await getCoreContractInstances();
        const shareAsAdmin = new ethers.Contract(holding.assetToken.contractAddress, shareArt.abi, admin);
        const tx = await shareAsAdmin.forceTransfer(sender.walletAddress, recipient.walletAddress, BigInt(qty));
        receipt = await tx.wait();
      }
    } catch (chainErr) {
      await prisma.tokenHolding.update({
        where: { id: holding.id },
        data: { tokenBalance: { increment: qty } },
      });
      console.error('[Marketplace transfer compliance revert]', chainErr);
      return res.status(403).json({
        success: false,
        code: 'ERC3643_COMPLIANCE_REVERTED',
        message: `Hợp đồng thông minh VehicleShareToken (ERC-3643) đã CHẶN giao dịch: Ví người nhận (${recipient.walletAddress.slice(0, 8)}...) chưa xác thực KYC ONCHAINID hoặc đang bị đóng băng!`,
      });
    }

    const txRec = await prisma.$transaction(async (tx) => {
      await tx.tokenHolding.upsert({
        where: {
          investorId_assetTokenId: {
            investorId: recipient.id,
            assetTokenId,
          },
        },
        update: { tokenBalance: { increment: qty } },
        create: {
          investorId: recipient.id,
          assetTokenId,
          tokenBalance: qty,
        },
      });

      const createdTx = await tx.tokenTransaction.create({
        data: {
          assetTokenId,
          fromUserId: sender.id,
          toUserId: recipient.id,
          transactionType: 'transfer',
          tokenAmount: qty,
          unitPrice: holding.assetToken.unitPrice,
          totalValue: qty * holding.assetToken.unitPrice,
          blockchainTxHash: receipt.hash,
          transactionStatus: 'success',
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: sender.id,
          action: 'TRANSFER_ERC3643_SHARES',
          entityType: 'transaction',
          entityId: createdTx.id,
          newValue: JSON.stringify({
            to: recipient.walletAddress,
            qty,
            txHash: receipt.hash,
          }),
        },
      });

      return createdTx;
    });

    return res.json({
      success: true,
      message: `Chuyển nhượng tuân thủ ERC-3643 thành công ${qty.toLocaleString('vi-VN')} cổ phần tới ${recipient.fullName}!`,
      txHash: receipt.hash,
      transactionId: txRec.id,
    });
  } catch (err) {
    console.error('[Marketplace POST /transfer]', err);
    return res.status(500).json({ success: false, message: 'Không thể hoàn tất chuyển nhượng do lỗi hệ thống.' });
  }
});

// GET /api/v1/marketplace/transactions (Anonymized ledger for Guest/INVESTOR/OWNER; full names for ADMIN; blocked for OPERATOR)
router.get('/marketplace/transactions', async (req, res) => {
  try {
    const caller = await getOptionalCaller(req);
    if (caller.role === 'OPERATOR') {
      return res.status(403).json({
        success: false,
        code: 'FORBIDDEN_ROLE',
        message: 'Người vận hành không có quyền truy cập sổ cái giao dịch cổ phần.',
      });
    }
    const isAdmin = caller.role === 'ADMIN';

    const [transactions, holdings] = await Promise.all([
      prisma.tokenTransaction.findMany({
        include: {
          assetToken: {
            select: {
              id: true,
              tokenSymbol: true,
              contractAddress: true,
              vaultAddress: true,
              unitPrice: true,
              asset: { select: { id: true, assetCode: true, vehicleName: true, ownerId: true } },
            },
          },
          fromUser: { select: { id: true, fullName: true, walletAddress: true } },
          toUser: { select: { id: true, fullName: true, walletAddress: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      caller.id
        ? prisma.tokenHolding.findMany({
            where: { investorId: caller.id, tokenBalance: { gt: 0 } },
            select: { assetTokenId: true, tokenBalance: true },
          })
        : Promise.resolve([]),
    ]);

    const myBalances = {};
    for (const h of holdings) {
      myBalances[h.assetTokenId] = h.tokenBalance;
    }

    const formatActor = (u) => {
      if (!u) return null;
      const isSelf = Boolean(caller.id && u.id === caller.id);
      if (isAdmin || isSelf) {
        return { fullName: u.fullName, walletAddress: u.walletAddress, isSelf };
      }
      return {
        fullName: formatPublicActor(u),
        walletAddress: formatPublicActor(u),
        isSelf: false,
      };
    };

    const sanitized = transactions.map((tx) => {
      const asset = tx.assetToken?.asset;
      const isMine = Boolean(caller.id && (tx.fromUserId === caller.id || tx.toUserId === caller.id));
      const isOwnVehicle = Boolean(caller.id && asset?.ownerId === caller.id);
      return {
        ...tx,
        isMine,
        isOwnVehicle,
        assetToken: tx.assetToken
          ? {
              id: tx.assetToken.id,
              tokenSymbol: tx.assetToken.tokenSymbol,
              contractAddress: tx.assetToken.contractAddress,
              vaultAddress: tx.assetToken.vaultAddress,
              unitPrice: tx.assetToken.unitPrice,
              asset: asset
                ? {
                    id: asset.id,
                    assetCode: asset.assetCode,
                    vehicleName: asset.vehicleName,
                    ...(isAdmin ? { ownerId: asset.ownerId } : {}),
                  }
                : null,
            }
          : null,
        fromUser: formatActor(tx.fromUser),
        toUser: formatActor(tx.toUser),
      };
    });

    return res.json({
      success: true,
      viewerRole: caller.role || 'GUEST',
      piiMasked: !isAdmin,
      transactions: sanitized,
      myBalances,
    });
  } catch (err) {
    console.error('[Marketplace GET /transactions]', err);
    return res.status(500).json({ success: false, message: 'Không thể tải lịch sử giao dịch. Vui lòng thử lại.' });
  }
});

export default router;
