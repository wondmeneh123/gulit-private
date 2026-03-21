import { Router } from 'express';
import * as c from './controller';
import { requireRoles } from '../auth/middleware';

export const reportsRouter = Router();
reportsRouter.use(requireRoles('SUPER', 'MANAGER', 'VIEWER'));
reportsRouter.get('/summary', c.summary);
reportsRouter.get('/loans', c.loans);
reportsRouter.get('/loan/:id', c.loan);
reportsRouter.get('/borrower/:id', c.borrower);
reportsRouter.get('/repayments', c.repayments);
reportsRouter.get('/outstanding', c.outstanding);
reportsRouter.get('/collections', c.collections);
reportsRouter.get('/admin-activity', c.adminActivity);
reportsRouter.get('/notifications', c.notifications);
