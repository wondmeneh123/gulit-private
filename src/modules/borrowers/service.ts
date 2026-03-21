import { and, asc, count, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { db } from '../../db';
import { borrowers } from '../../db/schema';
import { getPagination } from '../common/pagination';

export const createBorrower = async (payload: {
  fullName: string;
  mobile: string;
  nationalId: string;
  address?: string;
  createdByAdminId: number;
}) => {
  const [row] = await db.insert(borrowers).values(payload).returning();
  return row;
};

export const listBorrowers = async (query: { page?: number; limit?: number; search?: string }) => {
  const { safeLimit, safePage, offset } = getPagination(query.page, query.limit);
  const where = query.search
    ? or(
        ilike(borrowers.fullName, `%${query.search}%`),
        ilike(borrowers.mobile, `%${query.search}%`),
        ilike(borrowers.nationalId, `%${query.search}%`)
      )
    : undefined;

  const items = await db.query.borrowers.findMany({ where, limit: safeLimit, offset, orderBy: desc(borrowers.id) });
  const [total] = await db.select({ count: count() }).from(borrowers).where(where);
  return { items, meta: { page: safePage, limit: safeLimit, total: total.count } };
};

export const getBorrowerById = (id: number) => db.query.borrowers.findFirst({ where: eq(borrowers.id, id) });

export const updateBorrower = async (id: number, payload: Partial<{ fullName: string; mobile: string; nationalId: string; address: string }>) => {
  const [updated] = await db
    .update(borrowers)
    .set({ ...payload, updatedAt: sql`now()` })
    .where(eq(borrowers.id, id))
    .returning();
  return updated;
};
