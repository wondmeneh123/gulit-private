import { z } from 'zod';
import { asyncHandler, sendOk } from '../common/http';
import * as service from './service';
import { AuthRequest } from '../../types';

const createSchema = z.object({
  loan_id: z.coerce.number().int().positive(),
  amount: z.coerce.number().positive(),
  description: z.string().min(2),
  repayment_date: z.string().datetime()
});

export const createRepayment = asyncHandler(async (req: AuthRequest, res) => {
  const input = createSchema.parse(req.body);
  const imagePath = req.file ? `/transactions/${req.file.filename}` : undefined;
  sendOk(
    res,
    await service.createRepayment({
      loanId: input.loan_id,
      amount: input.amount,
      description: input.description,
      repaymentDate: new Date(input.repayment_date),
      transactionImage: imagePath,
      createdByAdminId: req.user!.id
    })
  );
});

export const listRepayments = asyncHandler(async (req, res) => sendOk(res, await service.listRepayments(req.query)));
export const getRepayment = asyncHandler(async (req, res) => sendOk(res, await service.getRepaymentById(Number(req.params.id))));
export const loanRepayments = asyncHandler(async (req, res) => sendOk(res, await service.listRepaymentsByLoan(Number(req.params.id))));
