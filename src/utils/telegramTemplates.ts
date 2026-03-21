export const loanCreatedMessage = (payload: Record<string, unknown>) =>
  `📌 Loan Created\nLoan #${payload.loanId}\nBorrower: ${payload.borrower}\nType: ${payload.loanType}\nPrincipal: ${payload.principal}\nNet Disbursed: ${payload.netDisbursed}`;

export const repaymentCreatedMessage = (payload: Record<string, unknown>) =>
  `💰 Repayment Recorded\nLoan #${payload.loanId}\nBorrower: ${payload.borrower}\nAmount: ${payload.amount}\nDate: ${payload.repaymentDate}\nBy: ${payload.admin}\nNote: ${payload.description}`;
