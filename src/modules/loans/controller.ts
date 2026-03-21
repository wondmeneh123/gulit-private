import { z } from 'zod';
import { asyncHandler, sendOk } from '../common/http';
import * as service from './service';
import { AuthRequest } from '../../types';

const createSchema = z.object({
  borrowerId: z.coerce.number().int().positive(),
  loanType: z.enum(['D108', 'B30']),
  principal: z.coerce.number().positive(),
  feeRate: z.coerce.number().positive().max(1).optional(),
  startDate: z.string().datetime().optional()
});

export const createLoan = asyncHandler(async (req: AuthRequest, res) => {
  const input = createSchema.parse(req.body);
  sendOk(
    res,
    await service.createLoan({
      ...input,
      startDate: input.startDate ? new Date(input.startDate) : new Date(),
      createdByAdminId: req.user!.id
    })
  );
});

export const listLoans = asyncHandler(async (req, res) =>
  sendOk(
    res,
    await service.listLoans({
      page: Number(req.query.page || 1),
      limit: Number(req.query.limit || 20),
      search: req.query.search as string,
      status: req.query.status as string,
      loanType: req.query.loan_type as string
    })
  )
);

export const getLoan = asyncHandler(async (req, res) => sendOk(res, await service.getLoanById(Number(req.params.id))));

export const patchStatus = asyncHandler(async (req, res) => {
  const input = z.object({ status: z.enum(['ACTIVE', 'COMPLETED', 'CANCELED', 'DEFAULTED']) }).parse(req.body);
  sendOk(res, await service.updateLoanStatus(Number(req.params.id), input.status));
});

export const getSummary = asyncHandler(async (req, res) => sendOk(res, await service.getLoanSummary(Number(req.params.id))));
