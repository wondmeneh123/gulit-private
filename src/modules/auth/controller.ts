import { Request, Response } from 'express';
import { z } from 'zod';
import { asyncHandler, sendOk } from '../common/http';
import * as authService from './service';
import { AuthRequest } from '../../types';

const loginSchema = z.object({ username: z.string().min(1), password: z.string().min(1) });

export const login = asyncHandler(async (req: Request, res: Response) => {
  const input = loginSchema.parse(req.body);
  sendOk(res, await authService.login(input.username, input.password));
});

export const me = asyncHandler(async (req: AuthRequest, res: Response) => sendOk(res, req.user));

export const logout = asyncHandler(async (_req: Request, res: Response) => sendOk(res, { loggedOut: true }));
