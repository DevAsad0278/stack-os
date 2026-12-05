import { roundMoney } from '@/lib/formatters';
import type {
  Expense,
  IncomeRecord,
  Invoice,
  LineItem,
  Milestone,
  Payment,
  Project,
  Quotation,
  Task,
} from '@/types/os';

export function calcDocumentTotals(items: LineItem[], discount: number, taxRate: number) {
  const subtotal = roundMoney(items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0));
  const safeDiscount = Math.min(Math.max(discount || 0, 0), subtotal);
  const taxable = roundMoney(subtotal - safeDiscount);
  const tax = roundMoney(taxable * ((taxRate || 0) / 100));
  const total = roundMoney(taxable + tax);
  return { subtotal, discount: safeDiscount, tax, total };
}

export function calcInvoiceAmounts(invoice: Invoice, payments: Payment[]) {
  const { subtotal, discount, tax, total } = calcDocumentTotals(
    invoice.items,
    invoice.discount,
    invoice.taxRate
  );
  const amountPaid = roundMoney(
    payments
      .filter((p) => p.invoiceId === invoice.id && p.status === 'Confirmed')
      .reduce((sum, p) => sum + p.amount, 0)
  );
  const balanceDue = Math.max(0, roundMoney(total - amountPaid));
  return { subtotal, discount, tax, total, amountPaid, balanceDue };
}

export function calcQuoteTotal(quote: Quotation): number {
  return calcDocumentTotals(quote.items, quote.discount, quote.taxRate).total;
}

/**
 * Project progress rule (per 05-project-management.md):
 * If the project has tasks, progress = (Done tasks / total tasks) * 100.
 * Otherwise, if it has milestones, progress = (Completed milestones / total milestones) * 100.
 * Delivered/Completed projects return 100%.
 */
export function calcProjectProgress(
  project: Project,
  tasks: Task[],
  milestones: Milestone[]
): { percentage: number; basis: string } {
  if (project.status === 'Delivered' || project.status === 'Completed') {
    return { percentage: 100, basis: 'Project marked complete' };
  }
  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  if (projectTasks.length > 0) {
    const done = projectTasks.filter((t) => t.status === 'Done').length;
    return {
      percentage: Math.round((done / projectTasks.length) * 100),
      basis: `${done}/${projectTasks.length} tasks done`,
    };
  }
  const projectMilestones = milestones.filter((m) => m.projectId === project.id);
  if (projectMilestones.length > 0) {
    const completed = projectMilestones.filter((m) => m.status === 'Completed').length;
    return {
      percentage: Math.round((completed / projectMilestones.length) * 100),
      basis: `${completed}/${projectMilestones.length} milestones complete`,
    };
  }
  return { percentage: 0, basis: 'No tasks yet' };
}

export function isReceivableInvoice(invoice: Invoice): boolean {
  return invoice.status !== 'Draft' && invoice.status !== 'Void' && invoice.status !== 'Paid';
}

export function calcTotalOutstandingReceivables(invoices: Invoice[], payments: Payment[]): number {
  return roundMoney(
    invoices
      .filter(isReceivableInvoice)
      .reduce((sum, inv) => sum + calcInvoiceAmounts(inv, payments).balanceDue, 0)
  );
}

export function filterByPeriod(dateStr: string, period: 'month' | 'last_month' | 'quarter' | 'all'): boolean {
  if (period === 'all') return true;
  const ym = dateStr.slice(0, 7);
  if (period === 'month') return ym === '2026-12';
  if (period === 'last_month') return ym === '2026-11';
  if (period === 'quarter') return ym === '2026-10' || ym === '2026-11' || ym === '2026-12';
  return true;
}

export function calcFinanceSummary(
  income: IncomeRecord[],
  expenses: Expense[],
  invoices: Invoice[],
  payments: Payment[],
  period: 'month' | 'last_month' | 'quarter' | 'all' = 'month'
) {
  const confirmedIncome = income.filter(
    (r) => r.status === 'Confirmed' && filterByPeriod(r.dateReceived, period)
  );
  const confirmedExpenses = expenses.filter(
    (e) => e.status === 'Confirmed' && filterByPeriod(e.date, period)
  );
  const revenueReceived = roundMoney(confirmedIncome.reduce((s, r) => s + r.amount, 0));
  const expensesPaid = roundMoney(confirmedExpenses.reduce((s, e) => s + e.amount, 0));
  const netCashMovement = roundMoney(revenueReceived - expensesPaid);
  const outstandingReceivables = calcTotalOutstandingReceivables(invoices, payments);

  return {
    revenueReceived,
    expensesPaid,
    netCashMovement,
    outstandingReceivables,
  };
}

export function buildMonthlyCashflowSeries(income: IncomeRecord[], expenses: Expense[]) {
  const months = [
    { key: '2026-09', label: 'Sep 2026' },
    { key: '2026-10', label: 'Oct 2026' },
    { key: '2026-11', label: 'Nov 2026' },
    { key: '2026-12', label: 'Dec 2026' },
  ];

  return months.map((m) => {
    const rev = income
      .filter((i) => i.status === 'Confirmed' && i.dateReceived.startsWith(m.key))
      .reduce((s, i) => s + i.amount, 0);
    const exp = expenses
      .filter((e) => e.status === 'Confirmed' && e.date.startsWith(m.key))
      .reduce((s, e) => s + e.amount, 0);
    return {
      month: m.label,
      income: rev,
      expenses: exp,
      net: rev - exp,
    };
  });
}
