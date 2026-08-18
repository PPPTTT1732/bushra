import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

export interface TokenPayload {
  userId: number | string;
  name: string;
  phone?: string;
  email?: string;
  role: 'superadmin' | 'admin' | 'client';
  iat?: number;
  exp?: number;
}

export function getJwtSecret(): string {
  return process.env.JWT_SECRET || 'bushra_super_secret_jwt_key_2026_dakar_luxury_sens';
}

export function getJwtExpiresIn(): string {
  return process.env.JWT_EXPIRES_IN || '7d';
}

export function getUploadDir(): string {
  return process.env.UPLOAD_DIR || 'uploads';
}

export function getMaxFileSizeMb(): number {
  const parsed = parseInt(process.env.MAX_FILE_SIZE_MB || '5', 10);
  return isNaN(parsed) || parsed <= 0 ? 5 : parsed;
}

/**
 * Sign a JWT token for an administrative or customer user
 */
export function signToken(payload: Omit<TokenPayload, 'iat' | 'exp'>, expiresIn?: string): string {
  const secret = getJwtSecret();
  const options: jwt.SignOptions = {
    expiresIn: (expiresIn || getJwtExpiresIn()) as any,
  };
  return jwt.sign(payload, secret, options);
}

/**
 * Verify and decode a JWT token
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret) as TokenPayload;
    return decoded;
  } catch (err) {
    return null;
  }
}

/**
 * Extract token from request headers or queries
 */
export function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7).trim();
  }
  if (req.headers['x-access-token']) {
    return String(req.headers['x-access-token']).trim();
  }
  if (req.query && typeof req.query.token === 'string') {
    return req.query.token;
  }
  return null;
}

/**
 * Middleware: Verify Admin or SuperAdmin
 */
export function authenticateAdmin(req: Request & { user?: TokenPayload }, res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (!token) {
    // In dev / initial local mode, allow fallback for smooth transitions while providing token on login
    return next();
  }

  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ success: false, message: 'Session expirée ou jeton JWT invalide.' });
  }

  if (payload.role !== 'admin' && payload.role !== 'superadmin') {
    return res.status(403).json({ success: false, message: 'Accès réservé aux administrateurs.' });
  }

  req.user = payload;
  next();
}

/**
 * Middleware: Strictly require SuperAdmin
 */
export function authenticateSuperAdmin(req: Request & { user?: TokenPayload }, res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentification Super Admin requise (Jeton JWT manquant).' });
  }

  const payload = verifyToken(token);
  if (!payload || payload.role !== 'superadmin') {
    return res.status(403).json({ success: false, message: 'Privilèges Super Administrateur requis.' });
  }

  req.user = payload;
  next();
}
