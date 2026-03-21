import { and, count, desc, eq, gte, lte, sql, sum } from 'drizzle-orm';
import { db } from '../../db';
import { admins, borrowers, loans, notificationLogs, repayments } from '../../db/schema';

export const summaryReport = async () => {
  const [totals] = await db
    .select({
      totalLoans: count(loans.id),
      totalPrincipal: sum(loans.principal),
      totalFeeAmount: sum(loans.feeAmount),
      totalDisbursed: sum(loans.netDisbursed),
      totalDue: sum(loans.totalDue),
      totalPaid: sum(loans.paidTotal),
      totalOutstanding: sum(loans.outstandingTotal)
    })
    .from(loans);

  const statusCounts = await db.select({ status: loans.status, total: count() }).from(loans).groupBy(loans.status);
  const typeCounts = await db.select({ loanType: loans.loanType, total: count() }).from(loans).groupBy(loans.loanType);
  return { totals, statusCounts, typeCounts };
};

export const loanDetailReport = async (loanId: number) => ({
  loan: await db.query.loans.findFirst({ where: eq(loans.id, loanId) }),
  borrower: await db
    .select({ b: borrowers })
    .from(loans)
    .innerJoin(borrowers, eq(loans.borrowerId, borrowers.id))
    .where(eq(loans.id, loanId)),
  repayments: await db.query.repayments.findMany({ where: eq(repayments.loanId, loanId), orderBy: desc(repayments.id) })
});

export const borrowerDetailReport = async (borrowerId: number) => ({
  borrower: await db.query.borrowers.findFirst({ where: eq(borrowers.id, borrowerId) }),
  loans: await db.query.loans.findMany({ where: eq(loans.borrowerId, borrowerId), orderBy: desc(loans.id) }),
  repayments: await db
    .select({ r: repayments })
    .from(repayments)
    .innerJoin(loans, eq(repayments.loanId, loans.id))
    .where(eq(loans.borrowerId, borrowerId)),
  totals: await db
    .select({ paid: sum(repayments.amount), due: sum(loans.totalDue), outstanding: sum(loans.outstandingTotal) })
    .from(loans)
    .leftJoin(repayments, eq(repayments.loanId, loans.id))
    .where(eq(loans.borrowerId, borrowerId))
});

export const repaymentsReport = async (q: any) => {
  const where = and(
    q.date_from ? gte(repayments.repaymentDate, new Date(q.date_from)) : undefined,
    q.date_to ? lte(repayments.repaymentDate, new Date(q.date_to)) : undefined,
    q.loan_id ? eq(repayments.loanId, Number(q.loan_id)) : undefined,
    q.admin_id ? eq(repayments.createdByAdminId, Number(q.admin_id)) : undefined
  );
  const rows = await db.query.repayments.findMany({ where, orderBy: desc(repayments.id), limit: Number(q.limit || 50), offset: Number(q.offset || 0) });
  const [totals] = await db.select({ amount: sum(repayments.amount) }).from(repayments).where(where);
  return { rows, totals };
};

export const outstandingReport = () =>
  db.query.loans.findMany({ where: eq(loans.status, 'ACTIVE'), orderBy: desc(loans.outstandingTotal) });

export const collectionsReport = async (groupBy: 'day' | 'week' | 'month', dateFrom?: string, dateTo?: string) => {
  const dateExpr = groupBy === 'day' ? sql`date_trunc('day', ${repayments.repaymentDate})` : groupBy === 'week' ? sql`date_trunc('week', ${repayments.repaymentDate})` : sql`date_trunc('month', ${repayments.repaymentDate})`;
  return db
    .select({ bucket: dateExpr, total: sum(repayments.amount) })
    .from(repayments)
    .where(and(dateFrom ? gte(repayments.repaymentDate, new Date(dateFrom)) : undefined, dateTo ? lte(repayments.repaymentDate, new Date(dateTo)) : undefined))
    .groupBy(dateExpr)
    .orderBy(dateExpr);
};

export const adminActivityReport = async () => ({
  loansCreated: await db.select({ adminId: loans.createdByAdminId, count: count(), totalPrincipal: sum(loans.principal) }).from(loans).groupBy(loans.createdByAdminId),
  repaymentsRecorded: await db.select({ adminId: repayments.createdByAdminId, count: count(), totalAmount: sum(repayments.amount) }).from(repayments).groupBy(repayments.createdByAdminId),
  admins: await db.query.admins.findMany()
});

export const notificationReport = () => db.query.notificationLogs.findMany({ orderBy: desc(notificationLogs.id), limit: 200 });
export const loansReport = (q: any) => db.query.loans.findMany({ limit: Number(q.limit || 50), offset: Number(q.offset || 0), orderBy: desc(loans.id) });
