import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { db } from '../../db';
import { admins } from '../../db/schema';
import { env } from '../../env';
import { AppError } from '../common/http';

export const login = async (username: string, password: string) => {
  const admin = await db.query.admins.findFirst({ where: eq(admins.username, username) });
  if (!admin || !admin.isActive) throw new AppError(401, 'Invalid credentials');

  const ok = await bcrypt.compare(password, admin.passwordHash);
  if (!ok) throw new AppError(401, 'Invalid credentials');

  const token = jwt.sign({ id: admin.id, username: admin.username, role: admin.role }, env.JWT_SECRET, {
    expiresIn: '1d'
  });
  return { token, admin: { id: admin.id, fullName: admin.fullName, username: admin.username, role: admin.role } };
};
