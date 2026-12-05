'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Ban, Plus } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/badge';
import { FilterChips } from '@/components/ui/filter-chips';
import { ListCard } from '@/components/ui/list-card';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { ConfirmDialog } from '@/components/ui/dialog';
import { Input, Select } from '@/components/ui/input';
import { PermissionDenied } from '@/components/ui/permission-denied';
import { formatCompactCurrency, formatCurrency, formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { calcFinanceSummary } from '@/lib/selectors';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';
import type { IncomeCategory, IncomeRecord, PaymentMethod } from '@/types/os';

export default function FinancePage() {
  const { toast } = useToast();
  const {
    activeRole,
    income,
    expenses,
    invoices,
    payments,
    clients,
    projects,
    settings,
    addIncome,
    updateIncomeStatus,
  } = useOSStore();

  const [period, setPeriod] = useState<'month' | 'last_month' | 'quarter' | 'all'>('all');
  const [addOpen, setAddOpen] = useState(false);
  const [voidTarget, setVoidTarget] = useState<IncomeRecord | null>(null);

  const [clientId, setClientId] = useState(clients[0]?.id ?? '');
  const [projectId, setProjectId] = useState('');
  const [dateReceived, setDateReceived] = useState('2026-12-05');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('Bank Transfer');
  const [category, setCategory] = useState<IncomeCategory>('Project Milestone');
  const [notes, setNotes] = useState('');

  const canView = hasCapability(activeRole, 'finance.view');
  const canManage = hasCapability(activeRole, 'finance.manage');

  const summary = useMemo(
    () => calcFinanceSummary(income, expenses, invoices, payments, period),
    [income, expenses, invoices, payments, period]
  );

  if (!canView) {
    return <PermissionDenied />;
  }

  const handleAddIncome = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!numeric || numeric <= 0) return;
    addIncome({
      clientId,
      projectId: projectId || undefined,
      dateReceived,
      amount: Math.round(numeric),
      paymentMethod: method,
      category,
      notes: notes.trim(),
      status: 'Confirmed',
    });
    setAmount('');
    setNotes('');
    setAddOpen(false);
    toast({ title: 'Income recorded' });
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Finance"
        description="Cash movement & income records"
        actions={
          <>
            <Link href="/expenses">
              <Button variant="outline" size="sm" className="h-10">
                Expenses
              </Button>
            </Link>
            {canManage && (
              <Button size="sm" className="h-10" onClick={() => setAddOpen(true)}>
                <Plus className="h-4 w-4" />
                Income
              </Button>
            )}
          </>
        }
      />

      <FilterChips
        value={period}
        onChange={setPeriod}
        options={[
          { label: 'All Time', value: 'all' },
          { label: 'Dec 2026', value: 'month' },
          { label: 'Nov 2026', value: 'last_month' },
          { label: 'Q4 2026', value: 'quarter' },
        ]}
      />

      <div className="grid grid-cols-2 gap-2.5">
        <Card className="p-3.5">
          <div className="text-[11px] text-[#777783]">Income Received</div>
          <div className="mt-1 text-base font-semibold tabular-nums text-emerald-700">
            {formatCompactCurrency(summary.revenueReceived, settings.defaultCurrency)}
          </div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] text-[#777783]">Expenses Paid</div>
          <div className="mt-1 text-base font-semibold tabular-nums text-[#20202A]">
            {formatCompactCurrency(summary.expensesPaid, settings.defaultCurrency)}
          </div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] text-[#777783]">Net Cash Movement</div>
          <div className="mt-1 text-base font-semibold tabular-nums text-[#70005F]">
            {formatCompactCurrency(summary.netCashMovement, settings.defaultCurrency)}
          </div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] text-[#777783]">Outstanding</div>
          <div className="mt-1 text-base font-semibold tabular-nums text-amber-700">
            {formatCompactCurrency(summary.outstandingReceivables, settings.defaultCurrency)}
          </div>
        </Card>
      </div>

      <div className="space-y-2.5">
        <h2 className="text-sm font-semibold text-[#20202A]">Income Ledger</h2>
        {income.map((r) => (
          <ListCard key={r.id}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-sm font-semibold text-[#20202A]">
                  {clients.find((c) => c.id === r.clientId)?.name ?? 'Client'}
                </div>
                <div className="text-xs text-[#777783]">
                  {r.reference} · {formatDate(r.dateReceived)} · {r.paymentMethod}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold tabular-nums text-emerald-700">
                  {formatCurrency(r.amount, settings.defaultCurrency)}
                </div>
                <div className="mt-0.5 flex items-center justify-end gap-1.5">
                  <StatusBadge label={r.status} />
                  {canManage && r.status === 'Confirmed' && (
                    <button
                      type="button"
                      onClick={() => setVoidTarget(r)}
                      className="rounded p-1 text-[#777783] hover:text-red-600"
                      aria-label="Void income"
                    >
                      <Ban className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </ListCard>
        ))}
      </div>

      <BottomSheet open={addOpen} onClose={() => setAddOpen(false)} title="Record Income">
        <form onSubmit={handleAddIncome} className="space-y-3.5">
          <Select value={clientId} onChange={(e) => setClientId(e.target.value)} className="h-11">
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="h-11">
            <option value="">No Linked Project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-2 gap-2.5">
            <Input
              type="number"
              inputMode="numeric"
              required
              min={1}
              className="h-11"
              placeholder="Amount (PKR) *"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <Input
              type="date"
              required
              className="h-11"
              value={dateReceived}
              onChange={(e) => setDateReceived(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <Select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className="h-11">
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="JazzCash">JazzCash</option>
              <option value="Easypaisa">Easypaisa</option>
              <option value="Card">Card</option>
              <option value="Cash">Cash</option>
            </Select>
            <Select value={category} onChange={(e) => setCategory(e.target.value as IncomeCategory)} className="h-11">
              <option value="Project Milestone">Project Milestone</option>
              <option value="Retainer">Retainer</option>
              <option value="Consultation">Consultation</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Other">Other</option>
            </Select>
          </div>
          <Input className="h-11" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes" />
          <Button type="submit" className="h-11 w-full justify-center">
            Save Income
          </Button>
        </form>
      </BottomSheet>

      <ConfirmDialog
        open={Boolean(voidTarget)}
        onClose={() => setVoidTarget(null)}
        onConfirm={() => {
          if (voidTarget) {
            updateIncomeStatus(voidTarget.id, 'Voided');
            toast({ title: `${voidTarget.reference} voided`, variant: 'info' });
          }
        }}
        title="Void income record?"
        message={`Voiding ${voidTarget?.reference} removes it from confirmed revenue totals.`}
        confirmLabel="Void Record"
      />
    </div>
  );
}
