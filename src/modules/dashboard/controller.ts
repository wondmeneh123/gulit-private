import { z } from 'zod';
import { asyncHandler, sendOk } from '../common/http';
import * as service from './service';

export const summary = asyncHandler(async (_req, res) => sendOk(res, await service.dashboardSummary()));
export const topOutstanding = asyncHandler(async (_req, res) => sendOk(res, await service.topBorrowersOutstanding()));
export const collections = asyncHandler(async (req, res) => {
  const input = z.object({ group_by: z.enum(['day', 'week', 'month']).default('day') }).parse(req.query);
  sendOk(res, await service.dashboardCollections(input.group_by));
});
export const loanTypes = asyncHandler(async (_req, res) => sendOk(res, await service.loanTypes()));
export const recentRepayments = asyncHandler(async (_req, res) => sendOk(res, await service.recentRepayments()));
export const outstandingLoans = asyncHandler(async (_req, res) => sendOk(res, await service.outstandingLoans()));
