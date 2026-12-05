'use client';

import React, { useMemo, useState } from 'react';
import { Ban, Plus, Search } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/badge';
import { FilterChips } from '@/components/ui/filter-chips';
import { ListCard } from '@/components/ui/list-card';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { ConfirmDialog } from '@/components/ui/dialog';
import { Input, Select } from '@/components/ui/input';
import { PermissionDenied } from '@/components/ui/permission-denied';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';
import type { Expense, ExpenseCategory, PaymentMethod } from '@/types/os';

const CATEGORIES: ExpenseCategory[] = [
  'Hosting & Servers',
  'Domains',
  'Salaries',
  'Software Subscriptions',
  'Marketing',
  'Office',
  'Travel',
  'Equipment',
  'Other',
];

export default function ExpensesPage() {
  const { toast } = useToast();
  const { activeRole, expenses, projects, settings, addExpense, updateExpenseStatus } = useOSStore();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [addOpen, setAddOpen] = useState(false);
  const [voidTarget, setVoidTarget] = useState<Expense | null>(null);

  const [payee, setPayee] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Hosting & Servers');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('2026-12-05');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('Bank Transfer');
  const [projectId, setProjectId] = useState('');
  const [recurring, setRecurring] = useState(false);

  const canView = hasCapability(activeRole, 'finance.view');
  const canManage = hasCapability(activeRole, 'finance.manage');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter((e) => {
      if (catFilter !== 'ALL' && e.category !== catFilter) return false;
      if (!q) return true;
      return (
        e.payee.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.reference.toLowerCase().includes(q)
      );
    });
  }, [expenses, search, catFilter]);

  if (!canView) {
    return <PermissionDenied />;
  }

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!payee.trim() || !num || num <= 0) return;
    addExpense({
      payee: payee.trim(),
      category,
      description: description.trim(),
      date,
      amount: Math.round(num),
      paymentMethod: method,
      recurring,
      projectId: projectId || undefined,
      status: 'Confirmed',
    });
    setPayee('');
    setDescription('');
    setAmount('');
    setRecurring(false);
    setAddOpen(false);
    toast({ title: 'Expense recorded' });
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Expenses"
        description={`${filtered.length} records`}
        actions={
          canManage && (
            <Button size="sm" className="h-10" onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" />
              Add
            </Button>
          )
        }
      />

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search payee or reference..."
          className="h-11 bg-[#F7F7F9]/70 pl-9"
        />
      </div>

      <FilterChips
        value={catFilter}
        onChange={setCatFilter}
        options={[
          { label: 'All', value: 'ALL' },
          ...CATEGORIES.map((c) => ({ label: c, value: c })),
        ]}
      />

      <div className="space-y-2.5">
        {filtered.map((e) => (
          <ListCard key={e.id}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-[#20202A]">{e.payee}</div>
                <div className="text-xs text-[#777783]">
                  {e.category} · {formatDate(e.date)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold tabular-nums text-[#20202A]">
                  {formatCurrency(e.amount, settings.defaultCurrency)}
                </div>
                <div className="mt-0.5 flex items-center justify-end gap-1.5">
                  <StatusBadge label={e.status} />
                  {canManage && e.status === 'Confirmed' && (
                    <button
                      type="button"
                      onClick={() => setVoidTarget(e)}
                      className="rounded p-1 text-[#777783] hover:text-red-600"
                      aria-label="Void expense"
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

      <BottomSheet open={addOpen} onClose={() => setAddOpen(false)} title="Record Expense">
        <form onSubmit={handleAdd} className="space-y-3.5">
          <Input required className="h-11" value={payee} onChange={(e) => setPayee(e.target.value)} placeholder="Vendor / Payee *" />
          <div className="grid grid-cols-2 gap-2.5">
            <Select value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)} className="h-11">
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
            <Input
              type="number"
              inputMode="numeric"
              required
              min={1}
              className="h-11"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount (PKR) *"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <Input type="date" required className="h-11" value={date} onChange={(e) => setDate(e.target.value)} />
            <Select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className="h-11">
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Card">Card</option>
              <option value="JazzCash">JazzCash</option>
              <option value="Easypaisa">Easypaisa</option>
              <option value="Cash">Cash</option>
            </Select>
          </div>
          <Select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="h-11">
            <option value="">General Overhead</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
          <Input className="h-11" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Notes / description" />
          <label className="flex items-center gap-2 text-xs text-[#20202A]">
            <input
              type="checkbox"
              checked={recurring}
              onChange={(e) => setRecurring(e.target.checked)}
              className="h-4 w-4 accent-[#F20B87]"
            />
            Recurring monthly expense
          </label>
          <Button type="submit" className="h-11 w-full justify-center">
            Save Expense
          </Button>
        </form>
      </BottomSheet>

      <ConfirmDialog
        open={Boolean(voidTarget)}
        onClose={() => setVoidTarget(null)}
        onConfirm={() => {
          if (voidTarget) {
            updateExpenseStatus(voidTarget.id, 'Voided');
            toast({ title: `${voidTarget.reference} voided`, variant: 'info' });
          }
        }}
        title="Void expense?"
        message={`Voiding ${voidTarget?.reference} excludes it from confirmed expense totals.`}
        confirmLabel="Void Expense"
      />
    </div>
  );
}
