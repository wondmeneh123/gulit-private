import { z } from 'zod';
import { asyncHandler, sendOk } from '../common/http';
import * as service from './service';

export const summary = asyncHandler(async (_req, res) => sendOk(res, await service.summaryReport()));
export const loans = asyncHandler(async (req, res) => sendOk(res, await service.loansReport(req.query)));
export const loan = asyncHandler(async (req, res) => sendOk(res, await service.loanDetailReport(Number(req.params.id))));
export const borrower = asyncHandler(async (req, res) => sendOk(res, await service.borrowerDetailReport(Number(req.params.id))));
export const repayments = asyncHandler(async (req, res) => sendOk(res, await service.repaymentsReport(req.query)));
export const outstanding = asyncHandler(async (_req, res) => sendOk(res, await service.outstandingReport()));
export const collections = asyncHandler(async (req, res) => {
  const input = z.object({ group_by: z.enum(['day', 'week', 'month']).default('day') }).parse(req.query);
  sendOk(res, await service.collectionsReport(input.group_by, req.query.date_from as string, req.query.date_to as string));
});
export const adminActivity = asyncHandler(async (_req, res) => sendOk(res, await service.adminActivityReport()));
export const notifications = asyncHandler(async (_req, res) => sendOk(res, await service.notificationReport()));
