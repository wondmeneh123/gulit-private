import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { authRouter } from './modules/auth/router';
import { borrowersRouter } from './modules/borrowers/router';
import { loansRouter } from './modules/loans/router';
import { repaymentsRouter } from './modules/repayments/router';
import { reportsRouter } from './modules/reports/router';
import { dashboardRouter } from './modules/dashboard/router';
import { corsOrigins } from './env';
import { requireAuth } from './modules/auth/middleware';

export const app = express();
app.use(helmet());
app.use(express.json());
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || corsOrigins.includes(origin)) return cb(null, true);
      return cb(new Error('CORS blocked'));
    },
    credentials: true
  })
);

app.use('/transactions', express.static(path.join(process.cwd(), 'src/public/transactions')));

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/auth', authRouter);
app.use('/borrowers', requireAuth, borrowersRouter);
app.use('/loans', requireAuth, loansRouter);
app.use('/repayments', requireAuth, repaymentsRouter);
app.use('/reports', requireAuth, reportsRouter);
app.use('/dashboard', requireAuth, dashboardRouter);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = err.statusCode || 400;
  res.status(status).json({ success: false, message: err.message || 'Internal error' });
});
