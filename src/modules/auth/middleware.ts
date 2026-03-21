import { NextFunction, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../env';
import { AuthRequest, AuthUser } from '../../types';

export const requireAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ success: false, message: 'Unauthorized' });

  try {
    const token = auth.replace('Bearer ', '');
    req.user = jwt.verify(token, env.JWT_SECRET) as AuthUser;
    next();
  } catch (_e) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

export const requireRoles = (...roles: AuthUser['role'][]) => (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
  if (!roles.includes(req.user.role)) return res.status(403).json({ success: false, message: 'Forbidden' });
  next();
};
