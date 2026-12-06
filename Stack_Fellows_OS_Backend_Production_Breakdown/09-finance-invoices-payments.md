# 09 — Finance, Expenses, Invoices & Payments

Finance views: received income, expenses paid, cash movement, outstanding receivables and project-wise summaries.

Expenses: reference, payee/vendor, category, description, amount, date, payment method, linked project, receipt metadata, status and creator.

Quotations: draft/issue, line items, quantities, unit prices, discount, configurable tax, total, expiry and status. Invoices: issue date, due date, items, totals, paid amount, balance and status. Payments: multiple partial payments per invoice, date, amount, method, reference and allocation.

Use numeric/decimal values. Use database transactions for payment allocation. Recalculate invoice balance from confirmed allocations. Prevent accidental over-allocation. Preserve audit history; do not hard-delete confirmed transactions.

Calculations:
- Received revenue = confirmed receipts, without double counting invoice payments.
- Expenses paid = confirmed paid expenses.
- Net cash movement = received cash minus paid expenses.
- Outstanding receivables = issued invoice balance.

Do not label cash movement as accounting profit without a defined accounting model. Restrict finance access server-side.
