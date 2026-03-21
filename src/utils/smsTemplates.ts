export const repaymentSmsTemplate = (name: string, amount: number, loanId: number) =>
  `Dear ${name}, we received repayment of ${amount.toFixed(2)} for loan #${loanId}. Thank you.`;
