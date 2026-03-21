import { pgEnum, pgTable, serial, varchar, text, timestamp, numeric, integer, boolean, index } from 'drizzle-orm/pg-core';

export const adminRoleEnum = pgEnum('admin_role', ['SUPER', 'MANAGER', 'OFFICER', 'VIEWER']);
export const loanTypeEnum = pgEnum('loan_type', ['D108', 'B30']);
export const loanStatusEnum = pgEnum('loan_status', ['ACTIVE', 'COMPLETED', 'CANCELED', 'DEFAULTED']);
export const notificationTypeEnum = pgEnum('notification_type', ['SMS', 'TELEGRAM']);
export const eventTypeEnum = pgEnum('event_type', ['LOAN_CREATED', 'REPAYMENT_CREATED']);

export const admins = pgTable('admins', {
  id: serial('id').primaryKey(),
  fullName: varchar('full_name', { length: 200 }).notNull(),
  username: varchar('username', { length: 100 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: adminRoleEnum('role').notNull().default('OFFICER'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
});

export const borrowers = pgTable('borrowers', {
  id: serial('id').primaryKey(),
  fullName: varchar('full_name', { length: 200 }).notNull(),
  mobile: varchar('mobile', { length: 30 }).notNull(),
  nationalId: varchar('national_id', { length: 100 }).notNull(),
  address: text('address'),
  createdByAdminId: integer('created_by_admin_id').references(() => admins.id).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (t) => ({
  mobileIdx: index('borrowers_mobile_idx').on(t.mobile),
  nationalIdIdx: index('borrowers_national_id_idx').on(t.nationalId)
}));

export const loans = pgTable('loans', {
  id: serial('id').primaryKey(),
  borrowerId: integer('borrower_id').references(() => borrowers.id).notNull(),
  loanType: loanTypeEnum('loan_type').notNull(),
  principal: numeric('principal', { precision: 14, scale: 2 }).notNull(),
  feeRate: numeric('fee_rate', { precision: 6, scale: 4 }).notNull(),
  feeAmount: numeric('fee_amount', { precision: 14, scale: 2 }).notNull(),
  netDisbursed: numeric('net_disbursed', { precision: 14, scale: 2 }).notNull(),
  totalDue: numeric('total_due', { precision: 14, scale: 2 }).notNull(),
  paidTotal: numeric('paid_total', { precision: 14, scale: 2 }).notNull().default('0'),
  outstandingTotal: numeric('outstanding_total', { precision: 14, scale: 2 }).notNull(),
  expectedDurationDays: integer('expected_duration_days').notNull(),
  expectedCollectionModel: varchar('expected_collection_model', { length: 50 }).notNull().default('manual'),
  status: loanStatusEnum('status').notNull().default('ACTIVE'),
  startDate: timestamp('start_date', { withTimezone: true }).notNull(),
  endDate: timestamp('end_date', { withTimezone: true }),
  createdByAdminId: integer('created_by_admin_id').references(() => admins.id).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (t) => ({
  borrowerIdx: index('loans_borrower_idx').on(t.borrowerId),
  statusIdx: index('loans_status_idx').on(t.status)
}));

export const repayments = pgTable('repayments', {
  id: serial('id').primaryKey(),
  loanId: integer('loan_id').references(() => loans.id).notNull(),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull(),
  description: text('description').notNull(),
  repaymentDate: timestamp('repayment_date', { withTimezone: true }).notNull(),
  transactionImage: text('transaction_image'),
  createdByAdminId: integer('created_by_admin_id').references(() => admins.id).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
}, (t) => ({
  loanIdx: index('repayments_loan_idx').on(t.loanId),
  dateIdx: index('repayments_date_idx').on(t.repaymentDate)
}));

export const notificationLogs = pgTable('notification_logs', {
  id: serial('id').primaryKey(),
  type: notificationTypeEnum('type').notNull(),
  target: varchar('target', { length: 255 }).notNull(),
  eventType: eventTypeEnum('event_type').notNull(),
  relatedLoanId: integer('related_loan_id').references(() => loans.id),
  relatedRepaymentId: integer('related_repayment_id').references(() => repayments.id),
  success: boolean('success').notNull(),
  responseMessage: text('response_message'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
});
