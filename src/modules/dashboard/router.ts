import { Router } from 'express';
import * as c from './controller';

export const dashboardRouter = Router();
dashboardRouter.get('/summary', c.summary);
dashboardRouter.get('/top-borrowers-outstanding', c.topOutstanding);
dashboardRouter.get('/collections', c.collections);
dashboardRouter.get('/loan-types', c.loanTypes);
dashboardRouter.get('/recent-repayments', c.recentRepayments);
dashboardRouter.get('/outstanding-loans', c.outstandingLoans);
