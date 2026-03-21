import { desc, eq, sql, sum } from 'drizzle-orm';
import { db } from '../../db';
import { loans, repayments } from '../../db/schema';
import { redis } from '../../redis/client';
import { collectionsReport } from '../reports/service';

export const dashboardSummary = async () => {
  const cached = await redis.get('dashboard:summary');
  if (cached) return JSON.parse(cached);
  const [row] = await db.select({ totalLoans: sql<number>`count(*)`, active: sql<number>`count(*) filter (where ${loans.status}='ACTIVE')`, totalOutstanding: sum(loans.outstandingTotal), totalCollected: sum(loans.paidTotal) }).from(loans);
  await redis.set('dashboard:summary', JSON.stringify(row), 'EX', 60);
  return row;
};

export const topBorrowersOutstanding = async () =>
  db.execute(sql`
    select b.id, b.full_name, b.mobile, sum(l.outstanding_total)::numeric as outstanding
    from borrowers b
    join loans l on l.borrower_id = b.id
    where l.status = 'ACTIVE'
    group by b.id
    order by outstanding desc
    limit 10
  `);

export const dashboardCollections = collectionsReport;
export const loanTypes = () => db.execute(sql`select loan_type, count(*)::int as count from loans group by loan_type`);
export const recentRepayments = () => db.query.repayments.findMany({ orderBy: desc(repayments.id), limit: 10 });
export const outstandingLoans = () => db.query.loans.findMany({ where: eq(loans.status, 'ACTIVE'), orderBy: desc(loans.outstandingTotal), limit: 20 });
