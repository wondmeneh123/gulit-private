import { Request } from 'express';

export type AuthUser = {
  id: number;
  username: string;
  role: 'SUPER' | 'MANAGER' | 'OFFICER' | 'VIEWER';
};

export interface AuthRequest extends Request {
  user?: AuthUser;
}
