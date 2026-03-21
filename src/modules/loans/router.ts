import { Router } from 'express';
import * as controller from './controller';
import { requireRoles } from '../auth/middleware';
import * as repaymentController from '../repayments/controller';

export const loansRouter = Router();
loansRouter.post('/', requireRoles('SUPER', 'MANAGER'), controller.createLoan);
loansRouter.get('/', controller.listLoans);
loansRouter.get('/:id', controller.getLoan);
loansRouter.patch('/:id/status', requireRoles('SUPER', 'MANAGER'), controller.patchStatus);
loansRouter.get('/:id/summary', controller.getSummary);
loansRouter.get('/:id/repayments', repaymentController.loanRepayments);
