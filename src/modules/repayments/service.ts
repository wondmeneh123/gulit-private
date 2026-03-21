import { and, count, desc, eq, gte, ilike, lte, or, sql, sum } from 'drizzle-orm';
import { db } from '../../db';
import { admins, borrowers, loans, notificationLogs, repayments } from '../../db/schema';
import { getPagination } from '../common/pagination';
import { AppError } from '../common/http';
import { roundMoney, toNum } from '../../utils/money';
import { sendTelegramPhoto, sendTelegramText } from '../../utils/telegram';
import { repaymentCreatedMessage } from '../../utils/telegramTemplates';
import { env } from '../../env';
import { repaymentSmsTemplate } from '../../utils/smsTemplates';
import { sendAfroSms } from '../../utils/afromessage';
import { redis } from '../../redis/client';

export const createRepayment = async (payload: {
  loanId: number;
  amount: number;
  description: string;
  repaymentDate: Date;
  transactionImage?: string;
  createdByAdminId: number;
}) => {
  const loan = await db.query.loans.findFirst({ where: eq(loans.id, payload.loanId) });
  if (!loan) throw new AppError(404, 'Loan not found');

  const [repayment] = await db
    .insert(repayments)
    .values({
      ...payload,
      amount: payload.amount.toFixed(2)
    })
    .returning();

  const [sumRow] = await db.select({ paid: sum(repayments.amount) }).from(repayments).where(eq(repayments.loanId, payload.loanId));
  const newPaid = roundMoney(toNum(sumRow.paid));
  const outstanding = roundMoney(toNum(loan.totalDue) - newPaid);
  const status = outstanding <= 0 ? 'COMPLETED' : loan.status;

  await db
    .update(loans)
    .set({ paidTotal: newPaid.toFixed(2), outstandingTotal: Math.max(0, outstanding).toFixed(2), status, updatedAt: sql`now()` })
    .where(eq(loans.id, payload.loanId));

  redis.del('dashboard:summary');

  const borrower = await db.query.borrowers.findFirst({ where: eq(borrowers.id, loan.borrowerId) });
  const admin = await db.query.admins.findFirst({ where: eq(admins.id, payload.createdByAdminId) });

  const msg = repaymentCreatedMessage({
    loanId: loan.id,
    borrower: borrower?.fullName,
    amount: payload.amount,
    repaymentDate: payload.repaymentDate.toISOString(),
    admin: admin?.username,
    description: payload.description
  });

  try {
    const imageUrl = payload.transactionImage ? `${env.PUBLIC_BASE_URL}${payload.transactionImage}` : undefined;
    const tRes = imageUrl ? await sendTelegramPhoto(imageUrl, msg) : await sendTelegramText(msg);
    await db.insert(notificationLogs).values({
      type: 'TELEGRAM',
      target: 'group',
      eventType: 'REPAYMENT_CREATED',
      relatedLoanId: loan.id,
      relatedRepaymentId: repayment.id,
      success: 'ok' in tRes ? Boolean(tRes.ok) : true,
      responseMessage: JSON.stringify(tRes)
    });
  } catch (error) {
    await db.insert(notificationLogs).values({
      type: 'TELEGRAM',
      target: 'group',
      eventType: 'REPAYMENT_CREATED',
      relatedLoanId: loan.id,
      relatedRepaymentId: repayment.id,
      success: false,
      responseMessage: String(error)
    });
  }

  if (borrower) {
    try {
      const smsRes = await sendAfroSms(borrower.mobile, repaymentSmsTemplate(borrower.fullName, payload.amount, loan.id));
      await db.insert(notificationLogs).values({
        type: 'SMS',
        target: borrower.mobile,
        eventType: 'REPAYMENT_CREATED',
        relatedLoanId: loan.id,
        relatedRepaymentId: repayment.id,
        success: 'ok' in smsRes ? Boolean(smsRes.ok) : true,
        responseMessage: JSON.stringify(smsRes)
      });
    } catch (error) {
      await db.insert(notificationLogs).values({
        type: 'SMS',
        target: borrower.mobile,
        eventType: 'REPAYMENT_CREATED',
        relatedLoanId: loan.id,
        relatedRepaymentId: repayment.id,
        success: false,
        responseMessage: String(error)
      });
    }
  }

  return repayment;
};

export const listRepayments = async (q: any) => {
  const { safeLimit, safePage, offset } = getPagination(q.page, q.limit);
  const where = and(
    q.loan_id ? eq(repayments.loanId, Number(q.loan_id)) : undefined,
    q.admin_id ? eq(repayments.createdByAdminId, Number(q.admin_id)) : undefined,
    q.date_from ? gte(repayments.repaymentDate, new Date(q.date_from)) : undefined,
    q.date_to ? lte(repayments.repaymentDate, new Date(q.date_to)) : undefined,
    q.search ? or(ilike(repayments.description, `%${q.search}%`), ilike(sql`cast(${repayments.loanId} as text)`, `%${q.search}%`)) : undefined
  );

  const items = await db.query.repayments.findMany({ where, limit: safeLimit, offset, orderBy: desc(repayments.id) });
  const [total] = await db.select({ count: count() }).from(repayments).where(where);
  return { items, meta: { page: safePage, limit: safeLimit, total: total.count } };
};

export const getRepaymentById = (id: number) => db.query.repayments.findFirst({ where: eq(repayments.id, id) });

export const listRepaymentsByLoan = (loanId: number) => db.query.repayments.findMany({ where: eq(repayments.loanId, loanId), orderBy: desc(repayments.id) });
