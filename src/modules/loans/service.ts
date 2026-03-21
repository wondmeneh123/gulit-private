import { and, count, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { db } from '../../db';
import { borrowers, loans, notificationLogs } from '../../db/schema';
import { getPagination } from '../common/pagination';
import { roundMoney, toNum } from '../../utils/money';
import { AppError } from '../common/http';
import { redis } from '../../redis/client';
import { sendTelegramText } from '../../utils/telegram';
import { loanCreatedMessage } from '../../utils/telegramTemplates';

const productConfig = {
  D108: { expectedDurationDays: 108, dueMultiplier: 1.1 },
  B30: { expectedDurationDays: 30, dueMultiplier: 1.1 }
} as const;

export const createLoan = async (payload: {
  borrowerId: number;
  loanType: 'D108' | 'B30';
  principal: number;
  feeRate?: number;
  startDate: Date;
  createdByAdminId: number;
}) => {
  const borrower = await db.query.borrowers.findFirst({ where: eq(borrowers.id, payload.borrowerId) });
  if (!borrower) throw new AppError(404, 'Borrower not found');

  const config = productConfig[payload.loanType];
  const feeRate = payload.feeRate ?? 0.1;
  const feeAmount = roundMoney(payload.principal * feeRate);
  const netDisbursed = roundMoney(payload.principal - feeAmount);
  const totalDue = roundMoney(payload.principal * config.dueMultiplier);

  const [loan] = await db
    .insert(loans)
    .values({
      borrowerId: payload.borrowerId,
      loanType: payload.loanType,
      principal: payload.principal.toFixed(2),
      feeRate: feeRate.toFixed(4),
      feeAmount: feeAmount.toFixed(2),
      netDisbursed: netDisbursed.toFixed(2),
      totalDue: totalDue.toFixed(2),
      paidTotal: '0',
      outstandingTotal: totalDue.toFixed(2),
      expectedDurationDays: config.expectedDurationDays,
      expectedCollectionModel: 'manual',
      startDate: payload.startDate,
      createdByAdminId: payload.createdByAdminId
    })
    .returning();

  redis.del('dashboard:summary');

  const message = loanCreatedMessage({
    loanId: loan.id,
    borrower: borrower.fullName,
    loanType: loan.loanType,
    principal: payload.principal,
    netDisbursed
  });

  try {
    const result = await sendTelegramText(message);
    await db.insert(notificationLogs).values({
      type: 'TELEGRAM',
      target: 'group',
      eventType: 'LOAN_CREATED',
      relatedLoanId: loan.id,
      success: 'ok' in result ? Boolean(result.ok) : true,
      responseMessage: JSON.stringify(result)
    });
  } catch (error) {
    await db.insert(notificationLogs).values({
      type: 'TELEGRAM',
      target: 'group',
      eventType: 'LOAN_CREATED',
      relatedLoanId: loan.id,
      success: false,
      responseMessage: String(error)
    });
  }

  return loan;
};

export const listLoans = async (q: { page?: number; limit?: number; search?: string; status?: string; loanType?: string }) => {
  const { safeLimit, safePage, offset } = getPagination(q.page, q.limit);
  const where = and(
    q.status ? eq(loans.status, q.status as any) : undefined,
    q.loanType ? eq(loans.loanType, q.loanType as any) : undefined,
    q.search
      ? or(
          ilike(sql`cast(${loans.id} as text)`, `%${q.search}%`),
          ilike(sql`cast(${loans.loanType} as text)`, `%${q.search}%`)
        )
      : undefined
  );
  const items = await db.query.loans.findMany({ where, limit: safeLimit, offset, orderBy: desc(loans.id) });
  const [total] = await db.select({ count: count() }).from(loans).where(where);
  return { items, meta: { page: safePage, limit: safeLimit, total: total.count } };
};

export const getLoanById = (id: number) => db.query.loans.findFirst({ where: eq(loans.id, id) });

export const updateLoanStatus = async (id: number, status: 'ACTIVE' | 'COMPLETED' | 'CANCELED' | 'DEFAULTED') => {
  const [row] = await db.update(loans).set({ status, updatedAt: sql`now()` }).where(eq(loans.id, id)).returning();
  return row;
};

export const getLoanSummary = async (id: number) => {
  const loan = await db.query.loans.findFirst({ where: eq(loans.id, id) });
  if (!loan) throw new AppError(404, 'Loan not found');
  return {
    loan,
    totals: {
      principal: toNum(loan.principal),
      totalDue: toNum(loan.totalDue),
      paidTotal: toNum(loan.paidTotal),
      outstanding: toNum(loan.outstandingTotal)
    }
  };
};
