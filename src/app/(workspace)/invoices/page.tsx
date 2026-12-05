'use client';

import React, { useMemo, useState } from 'react';
import { CreditCard, FileText, Plus, Printer, Search, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/badge';
import { FilterChips } from '@/components/ui/filter-chips';
import { ListCard } from '@/components/ui/list-card';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Dialog } from '@/components/ui/dialog';
import { Input, Select, Textarea } from '@/components/ui/input';
import { PermissionDenied } from '@/components/ui/permission-denied';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { calcDocumentTotals, calcInvoiceAmounts } from '@/lib/selectors';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';
import { generateId } from '@/lib/utils';
import type { Invoice, InvoiceStatus, LineItem, PaymentMethod } from '@/types/os';

export default function InvoicesPage() {
  const { toast } = useToast();
  const {
    activeRole,
    invoices,
    payments,
    clients,
    projects,
    settings,
    addInvoice,
    updateInvoiceStatus,
    recordInvoicePayment,
  } = useOSStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [createOpen, setCreateOpen] = useState(false);
  const [paymentInvoice, setPaymentInvoice] = useState<Invoice | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);

  const [clientId, setClientId] = useState(clients[0]?.id ?? '');
  const [projectId, setProjectId] = useState('');
  const [issueDate, setIssueDate] = useState('2026-12-05');
  const [dueDate, setDueDate] = useState('2026-12-20');
  const [discount, setDiscount] = useState(0);
  const [taxRate, setTaxRate] = useState(settings.defaultTaxRate);
  const [terms, setTerms] = useState('Net 15 days.');
  const [items, setItems] = useState<LineItem[]>([
    { id: 'item-1', description: 'Development Milestone', quantity: 1, unitPrice: 250000 },
  ]);

  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState('2026-12-05');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('Bank Transfer');
  const [payRef, setPayRef] = useState('');

  const canManage = hasCapability(activeRole, 'invoices.manage');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== 'ALL' && inv.status !== statusFilter) return false;
      if (!q) return true;
      const clientName = clients.find((c) => c.id === inv.clientId)?.name ?? '';
      return inv.number.toLowerCase().includes(q) || clientName.toLowerCase().includes(q);
    });
  }, [invoices, clients, search, statusFilter]);

  if (!canManage) {
    return <PermissionDenied />;
  }

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = items.filter((i) => i.description.trim() && i.unitPrice > 0);
    if (validItems.length === 0) return;
    addInvoice({
      clientId,
      projectId: projectId || undefined,
      issueDate,
      dueDate,
      items: validItems,
      discount,
      taxRate,
      terms,
      status: 'Issued',
    });
    setCreateOpen(false);
    toast({ title: 'Invoice issued' });
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentInvoice) return;
    const amt = Number(payAmount);
    if (!amt || amt <= 0) return;
    const receipt = recordInvoicePayment(paymentInvoice.id, {
      amount: Math.round(amt),
      date: payDate,
      method: payMethod,
      reference: payRef.trim() || 'TXN-DEMO',
    });
    setPaymentInvoice(null);
    setPayAmount('');
    setPayRef('');
    if (receipt) {
      toast({
        title: `Payment recorded (${receipt.receiptNumber})`,
        description: `${formatCurrency(receipt.amount, settings.defaultCurrency)} allocated.`,
      });
    }
  };

  const draftTotals = calcDocumentTotals(items, discount, taxRate);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Invoices"
        description={`${filtered.length} invoices`}
        actions={
          <Button size="sm" className="h-10" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Issue
          </Button>
        }
      />

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search invoice # or client..."
          className="h-11 bg-[#F7F7F9]/70 pl-9"
        />
      </div>

      <FilterChips
        value={statusFilter}
        onChange={setStatusFilter}
        options={[
          { label: 'All', value: 'ALL' },
          { label: 'Issued', value: 'Issued' },
          { label: 'Partially Paid', value: 'Partially Paid' },
          { label: 'Overdue', value: 'Overdue' },
          { label: 'Paid', value: 'Paid' },
          { label: 'Draft', value: 'Draft' },
        ]}
      />

      <div className="space-y-2.5">
        {filtered.map((inv) => {
          const client = clients.find((c) => c.id === inv.clientId);
          const { total, balanceDue } = calcInvoiceAmounts(inv, payments);
          return (
            <ListCard key={inv.id}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-[#20202A]">{inv.number}</div>
                  <div className="text-xs text-[#777783]">
                    {client?.name} · Due {formatDate(inv.dueDate)}
                  </div>
                </div>
                <StatusBadge label={inv.status} />
              </div>

              <div className="mt-2.5 flex items-center justify-between text-xs">
                <span className="text-[#777783]">
                  Total: <strong className="text-[#20202A]">{formatCurrency(total, settings.defaultCurrency)}</strong>
                </span>
                <span className={balanceDue > 0 ? 'font-semibold text-amber-700' : 'font-semibold text-emerald-700'}>
                  Due: {formatCurrency(balanceDue, settings.defaultCurrency)}
                </span>
              </div>

              <div className="mt-3 flex gap-2 border-t border-[#EEEEF1] pt-2.5">
                {balanceDue > 0 && inv.status !== 'Draft' && inv.status !== 'Void' && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-9 flex-1 justify-center"
                    onClick={() => {
                      setPaymentInvoice(inv);
                      setPayAmount(String(balanceDue));
                    }}
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    Record Payment
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-9 flex-1 justify-center border border-[#EEEEF1]"
                  onClick={() => setPreviewInvoice(inv)}
                >
                  <FileText className="h-3.5 w-3.5" />
                  PDF Preview
                </Button>
              </div>
            </ListCard>
          );
        })}
      </div>

      {/* Create Invoice Bottom Sheet */}
      <BottomSheet open={createOpen} onClose={() => setCreateOpen(false)} title="Create Invoice">
        <form onSubmit={handleCreateInvoice} className="space-y-3.5">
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
            <Input type="date" className="h-11" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} />
            <Input type="date" className="h-11" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>

          <div className="space-y-2 border-t border-[#EEEEF1] pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">Line Items</span>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setItems((prev) => [
                    ...prev,
                    { id: generateId('ii'), description: '', quantity: 1, unitPrice: 0 },
                  ])
                }
              >
                <Plus className="h-3 w-3" />
                Add
              </Button>
            </div>
            {items.map((item, idx) => (
              <div key={item.id} className="grid grid-cols-12 gap-1.5">
                <Input
                  className="col-span-6 h-10"
                  placeholder="Item"
                  value={item.description}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it))
                    )
                  }
                />
                <Input
                  className="col-span-2 h-10"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={item.quantity}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((it, i) =>
                        i === idx ? { ...it, quantity: Number(e.target.value) || 1 } : it
                      )
                    )
                  }
                />
                <Input
                  className="col-span-3 h-10"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={item.unitPrice}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((it, i) =>
                        i === idx ? { ...it, unitPrice: Number(e.target.value) || 0 } : it
                      )
                    )
                  }
                />
                <button
                  type="button"
                  onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                  className="col-span-1 flex items-center justify-center text-[#777783]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Input
              type="number"
              inputMode="numeric"
              className="h-10"
              placeholder="Discount"
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value) || 0)}
            />
            <Input
              type="number"
              inputMode="numeric"
              className="h-10"
              placeholder="Tax %"
              value={taxRate}
              onChange={(e) => setTaxRate(Number(e.target.value) || 0)}
            />
          </div>

          <div className="rounded-xl bg-[#F7F7F9] p-3 text-right text-sm font-semibold">
            Total: {formatCurrency(draftTotals.total, settings.defaultCurrency)}
          </div>

          <Textarea rows={2} value={terms} onChange={(e) => setTerms(e.target.value)} />
          <Button type="submit" className="h-11 w-full justify-center">
            Issue Invoice
          </Button>
        </form>
      </BottomSheet>

      {/* Record Payment Bottom Sheet */}
      <BottomSheet
        open={Boolean(paymentInvoice)}
        onClose={() => setPaymentInvoice(null)}
        title={`Payment — ${paymentInvoice?.number ?? ''}`}
      >
        {paymentInvoice && (
          <form onSubmit={handleRecordPayment} className="space-y-3.5">
            <div className="rounded-xl bg-[#F7F7F9] p-3 text-xs text-[#777783]">
              Balance Due:{' '}
              <strong className="text-[#20202A]">
                {formatCurrency(
                  calcInvoiceAmounts(paymentInvoice, payments).balanceDue,
                  settings.defaultCurrency
                )}
              </strong>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Input
                type="number"
                inputMode="numeric"
                required
                min={1}
                className="h-11"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                placeholder="Amount *"
              />
              <Input type="date" required className="h-11" value={payDate} onChange={(e) => setPayDate(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Select value={payMethod} onChange={(e) => setPayMethod(e.target.value as PaymentMethod)} className="h-11">
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="JazzCash">JazzCash</option>
                <option value="Easypaisa">Easypaisa</option>
                <option value="Card">Card</option>
                <option value="Cash">Cash</option>
              </Select>
              <Input className="h-11" value={payRef} onChange={(e) => setPayRef(e.target.value)} placeholder="Reference #" />
            </div>
            <Button type="submit" className="h-11 w-full justify-center">
              Allocate Payment
            </Button>
          </form>
        )}
      </BottomSheet>

      {/* Printable PDF Preview Dialog */}
      <Dialog
        open={Boolean(previewInvoice)}
        onClose={() => setPreviewInvoice(null)}
        title={`Invoice — ${previewInvoice?.number ?? ''}`}
        maxWidth="max-w-md"
      >
        {previewInvoice && (() => {
          const client = clients.find((c) => c.id === previewInvoice.clientId);
          const { subtotal, discount: disc, tax, total, amountPaid, balanceDue } =
            calcInvoiceAmounts(previewInvoice, payments);
          return (
            <div className="space-y-4 text-xs">
              <div className="flex items-start justify-between border-b border-[#EEEEF1] pb-4">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/logo.jpeg"
                    alt="Stack Fellows"
                    className="h-10 w-10 rounded-md object-contain"
                  />
                  <div>
                    <div className="text-sm font-semibold text-[#20202A]">{settings.companyName}</div>
                    <div className="text-[11px] text-[#777783]">{settings.email}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-[#70005F]">INVOICE</div>
                  <div className="font-medium">{previewInvoice.number}</div>
                </div>
              </div>

              <div className="flex justify-between">
                <div>
                  <div className="text-[#777783]">Bill To:</div>
                  <div className="font-semibold text-[#20202A]">{client?.company}</div>
                </div>
                <StatusBadge label={previewInvoice.status} />
              </div>

              <div className="divide-y divide-[#EEEEF1] border-y border-[#EEEEF1]">
                {previewInvoice.items.map((it) => (
                  <div key={it.id} className="flex justify-between py-2">
                    <span>
                      {it.description} × {it.quantity}
                    </span>
                    <span className="font-medium tabular-nums">
                      {formatCurrency(it.quantity * it.unitPrice, settings.defaultCurrency)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 text-right">
                <div>Subtotal: {formatCurrency(subtotal, settings.defaultCurrency)}</div>
                {disc > 0 && <div>Discount: -{formatCurrency(disc, settings.defaultCurrency)}</div>}
                {tax > 0 && <div>Tax: {formatCurrency(tax, settings.defaultCurrency)}</div>}
                <div className="text-sm font-semibold text-[#20202A]">
                  Total: {formatCurrency(total, settings.defaultCurrency)}
                </div>
                <div className="text-emerald-700">
                  Paid: {formatCurrency(amountPaid, settings.defaultCurrency)}
                </div>
                <div className="font-semibold text-[#BD078F]">
                  Balance Due: {formatCurrency(balanceDue, settings.defaultCurrency)}
                </div>
              </div>

              <div className="no-print flex items-center gap-2 border-t border-[#EEEEF1] pt-3">
                <Select
                  value={previewInvoice.status}
                  onChange={(e) => {
                    const next = e.target.value as InvoiceStatus;
                    updateInvoiceStatus(previewInvoice.id, next);
                    setPreviewInvoice({ ...previewInvoice, status: next });
                    toast({ title: `Invoice marked ${next}` });
                  }}
                  className="h-10"
                >
                  <option value="Draft">Draft</option>
                  <option value="Issued">Issued</option>
                  <option value="Partially Paid">Partially Paid</option>
                  <option value="Paid">Paid</option>
                  <option value="Overdue">Overdue</option>
                  <option value="Void">Void</option>
                </Select>
                <Button className="h-10 shrink-0" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" />
                  Print PDF
                </Button>
              </div>
            </div>
          );
        })()}
      </Dialog>
    </div>
  );
}
