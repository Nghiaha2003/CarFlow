import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';

function resolveJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16) {
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET (>= 16 characters) must be configured in production.');
  }
  // shortcut: dev fallback for zero-config local thesis demo, production throws above when JWT_SECRET is unset
  return 'carflow_rwa_super_secret_jwt_key_change_in_prod_2026';
}

const JWT_SECRET = resolveJwtSecret();

export function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role?.roleName || user.roleName,
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

export async function authenticateJWT(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      code: 'UNAUTHORIZED',
      message: 'Yêu cầu đăng nhập (Thiếu JWT Bearer Token).',
    });
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { role: true },
    });

    if (!user || user.status !== 'active') {
      return res.status(401).json({
        success: false,
        code: 'ACCOUNT_INACTIVE',
        message: 'Tài khoản không tồn tại hoặc đã bị khóa.',
      });
    }

    req.user = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      walletAddress: user.walletAddress,
      kycStatus: user.kycStatus,
      role: user.role.roleName,
    };
    next();
  } catch {
    return res.status(401).json({
      success: false,
      code: 'INVALID_OR_EXPIRED_TOKEN',
      message: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn (24h).',
    });
  }
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        code: 'UNAUTHORIZED',
        message: 'Chưa xác thực người dùng.',
      });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        code: 'FORBIDDEN_ROLE',
        message: `Quyền truy cập bị từ chối. Yêu cầu vai trò: ${allowedRoles.join(', ')} (Hiện tại: ${req.user.role}).`,
      });
    }
    next();
  };
}

export async function getOptionalCaller(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { id: null, role: null };
  }
  try {
    const payload = jwt.verify(authHeader.slice(7), JWT_SECRET);
    const userId = payload?.sub || payload?.userId || null;
    if (!userId) return { id: null, role: null };
    const dbUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, status: true, role: { select: { roleName: true } } },
    });
    if (!dbUser || dbUser.status !== 'active') {
      return { id: null, role: null };
    }
    return { id: dbUser.id, role: dbUser.role.roleName };
  } catch {
    return { id: null, role: null };
  }
}

export function formatPublicActor(user) {
  if (!user) return 'System';
  if (user.walletAddress && user.walletAddress.length >= 10) {
    return `${user.walletAddress.slice(0, 6)}...${user.walletAddress.slice(-4)}`;
  }
  if (!user.fullName) return '0x0000...0000';
  const first = user.fullName.trim()[0] || 'U';
  const tag = user.id ? ` #${user.id.slice(0, 4)}` : '';
  return `${first}***${tag}`;
}

export function maskVin(vin) {
  if (!vin) return null;
  if (vin.length <= 4) return '***';
  return `***${vin.slice(-4)}`;
}
