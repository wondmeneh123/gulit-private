# Gulit-Privet Frontend Integration Guide

This document explains how your frontend should work with the Gulit-Privet backend APIs.

---

## 1) Base Setup

- **Base URL (dev):** `http://localhost:4000`
- **Auth style:** `Authorization: Bearer <JWT_TOKEN>`
- **Content types:**
  - JSON endpoints: `application/json`
  - Repayment creation with image: `multipart/form-data`

### Standard API response shape

Most endpoints return:

```json
{
  "success": true,
  "message": "ok",
  "data": {}
}
```

Error shape:

```json
{
  "success": false,
  "message": "Error details"
}
```

---

## 2) Authentication + Role Behavior

### Roles
- `SUPER`: full access
- `MANAGER`: create borrowers/loans/repayments + reports
- `OFFICER`: create borrowers/repayments + operational access
- `VIEWER`: read-only reporting/monitoring

### Login
`POST /auth/login`

```json
{
  "username": "superadmin",
  "password": "ChangeMe123!"
}
```

Success data includes:
- `token`
- `admin` object (`id`, `fullName`, `username`, `role`)

### Current user
`GET /auth/me`
- Requires Bearer token.
- Use this to restore session on app refresh.

### Logout
`POST /auth/logout`
- Backend is stateless JWT-based right now.
- Frontend should clear token locally.

### Frontend auth pattern (recommended)
1. Login page calls `/auth/login`
2. Save token (prefer secure cookie if you add BFF, otherwise localStorage/sessionStorage)
3. Attach token in Axios/Fetch interceptor
4. On 401: clear token and redirect to login
5. Use `/auth/me` at app bootstrap to get role + user context

---

## 3) Borrower Module (Frontend)

## Create borrower
`POST /borrowers`

```json
{
  "fullName": "Abebe Kebede",
  "mobile": "0911223344",
  "nationalId": "FAYDA-1234",
  "address": "Addis Ababa"
}
```

## List borrowers
`GET /borrowers?page=1&limit=20&search=abebe`

Search supports:
- borrower name
- mobile
- national ID

Use response `data.meta` for pagination UI.

## Borrower detail
`GET /borrowers/:id`

## Update borrower
`PATCH /borrowers/:id`
- Send only changed fields.

---

## 4) Loan Module (Frontend)

## Create loan
`POST /loans`

```json
{
  "borrowerId": 1,
  "loanType": "D108",
  "principal": 100000,
  "feeRate": 0.1,
  "startDate": "2026-03-21T00:00:00.000Z"
}
```

### Important business behavior
- No repayment schedule rows are auto-created.
- Loan type (`D108`, `B30`) is a product/reference type.
- Repayments are entered manually by admins.

## List loans
`GET /loans?page=1&limit=20&search=108&status=ACTIVE&loan_type=D108`

## Loan detail
`GET /loans/:id`

## Loan summary
`GET /loans/:id/summary`

## Loan repayments
`GET /loans/:id/repayments`

## Update loan status
`PATCH /loans/:id/status`

```json
{ "status": "DEFAULTED" }
```

Allowed statuses:
- `ACTIVE`
- `COMPLETED`
- `CANCELED`
- `DEFAULTED`

---

## 5) Repayment Module (Frontend)

## Create repayment (with optional screenshot)
`POST /repayments`

**Content-Type:** `multipart/form-data`

Form fields:
- `loan_id` (number)
- `amount` (number)
- `description` (required text)
- `repayment_date` (ISO date-time)
- `transaction_image` (optional image file)

### JS example using `FormData`

```ts
const form = new FormData();
form.append('loan_id', String(loanId));
form.append('amount', String(amount));
form.append('description', description);
form.append('repayment_date', new Date(repaymentDate).toISOString());
if (file) form.append('transaction_image', file);

await fetch(`${BASE_URL}/repayments`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
  body: form
});
```

## List repayments
`GET /repayments?page=1&limit=20&search=&loan_id=&admin_id=&date_from=&date_to=`

## Repayment detail
`GET /repayments/:id`

### Repayment image rendering
If `transactionImage` exists (example: `/transactions/17111111-slip.jpg`), render using:

```txt
${PUBLIC_API_BASE_URL}${transactionImage}
```

Example final URL:
`http://localhost:4000/transactions/17111111-slip.jpg`

---

## 6) Reports Module (Frontend)

Use this module for report pages and export features.

- `GET /reports/summary`
- `GET /reports/loans`
- `GET /reports/loan/:id`
- `GET /reports/borrower/:id`
- `GET /reports/repayments?date_from=&date_to=&loan_id=&admin_id=&limit=&offset=`
- `GET /reports/outstanding`
- `GET /reports/collections?group_by=day|week|month&date_from=&date_to=`
- `GET /reports/admin-activity`
- `GET /reports/notifications`

### Suggested report UI pages
1. Portfolio summary dashboard
2. Loan detail report page
3. Borrower statement page
4. Collections trend chart (day/week/month)
5. Outstanding ranking table
6. Notification audit log table

---

## 7) Dashboard Module (Frontend)

- `GET /dashboard/summary`
- `GET /dashboard/top-borrowers-outstanding`
- `GET /dashboard/collections?group_by=day|week|month`
- `GET /dashboard/loan-types`
- `GET /dashboard/recent-repayments`
- `GET /dashboard/outstanding-loans`

### Suggested home dashboard cards
- Total loans
- Active loans
- Total collected
- Total outstanding
- Today’s collection
- Recent repayments feed

---

## 8) Frontend Permission Matrix (Recommended)

Hide/disable actions by role:

- `SUPER`: everything
- `MANAGER`: borrower create/edit, loan create/status update, repayment create, full reports
- `OFFICER`: borrower create/edit, repayment create, list/view operational records
- `VIEWER`: no create/update actions; read-only analytics and reports

Implement both:
1. **Route guard** (prevent navigating to unauthorized pages)
2. **Component guard** (hide buttons/forms)

---

## 9) Notification Behavior You Should Expect

- On loan create: Telegram attempt is triggered.
- On repayment create: Telegram attempt is triggered (with image if uploaded).
- On repayment create: SMS is attempted only when `SMS_ENABLED=true`.
- Notification failures do **not** block loan/repayment success.

Frontend should show operation success based on API success, not notification success.

---

## 10) Recommended Frontend Data Models (TypeScript)

```ts
export type AdminRole = 'SUPER' | 'MANAGER' | 'OFFICER' | 'VIEWER';
export type LoanType = 'D108' | 'B30';
export type LoanStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELED' | 'DEFAULTED';

export interface Borrower {
  id: number;
  fullName: string;
  mobile: string;
  nationalId: string;
  address?: string | null;
}

export interface Loan {
  id: number;
  borrowerId: number;
  loanType: LoanType;
  principal: string;
  feeRate: string;
  feeAmount: string;
  netDisbursed: string;
  totalDue: string;
  paidTotal: string;
  outstandingTotal: string;
  status: LoanStatus;
}

export interface Repayment {
  id: number;
  loanId: number;
  amount: string;
  description: string;
  repaymentDate: string;
  transactionImage?: string | null;
  createdByAdminId: number;
}
```

> Note: numeric money values come from DB as strings in many PostgreSQL clients. Convert on frontend where needed.

---

## 11) Practical Frontend Workflow

1. Create borrower
2. Create loan for borrower
3. Open loan detail page
4. Record repayments manually over time
5. Show repayment history table + attachment previews
6. Show computed paid/outstanding fields from loan
7. Use reports for back-office reconciliation

---

## 12) Operational Tips

- Always send ISO date strings (`new Date().toISOString()`).
- Use server-side pagination parameters for large tables.
- Debounce search fields (250–400ms).
- For money UI, format numbers consistently (ETB locale if desired).
- For uploads, validate file size/type in UI before submit.

---

## 13) Quick Endpoint Checklist for Frontend Team

### Auth
- [ ] POST `/auth/login`
- [ ] GET `/auth/me`
- [ ] POST `/auth/logout`

### Borrowers
- [ ] POST `/borrowers`
- [ ] GET `/borrowers`
- [ ] GET `/borrowers/:id`
- [ ] PATCH `/borrowers/:id`

### Loans
- [ ] POST `/loans`
- [ ] GET `/loans`
- [ ] GET `/loans/:id`
- [ ] PATCH `/loans/:id/status`
- [ ] GET `/loans/:id/summary`
- [ ] GET `/loans/:id/repayments`

### Repayments
- [ ] POST `/repayments` (multipart)
- [ ] GET `/repayments`
- [ ] GET `/repayments/:id`

### Reports
- [ ] GET `/reports/summary`
- [ ] GET `/reports/loans`
- [ ] GET `/reports/loan/:id`
- [ ] GET `/reports/borrower/:id`
- [ ] GET `/reports/repayments`
- [ ] GET `/reports/outstanding`
- [ ] GET `/reports/collections`
- [ ] GET `/reports/admin-activity`
- [ ] GET `/reports/notifications`

### Dashboard
- [ ] GET `/dashboard/summary`
- [ ] GET `/dashboard/top-borrowers-outstanding`
- [ ] GET `/dashboard/collections`
- [ ] GET `/dashboard/loan-types`
- [ ] GET `/dashboard/recent-repayments`
- [ ] GET `/dashboard/outstanding-loans`

---

If you want, next I can also generate a **ready-to-use frontend API client** (`axios` service + typed endpoints + react-query hooks) in a separate markdown/code bundle.
