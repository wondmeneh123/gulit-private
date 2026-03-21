import { Router } from 'express';
import * as controller from './controller';
import { requireRoles } from '../auth/middleware';
import { uploadTransactionImage } from '../../utils/upload';

export const repaymentsRouter = Router();
repaymentsRouter.post('/', requireRoles('SUPER', 'MANAGER', 'OFFICER'), uploadTransactionImage.single('transaction_image'), controller.createRepayment);
repaymentsRouter.get('/', controller.listRepayments);
repaymentsRouter.get('/loan/:id', controller.loanRepayments);
repaymentsRouter.get('/:id', controller.getRepayment);
