'use client';

import React, { useMemo, useState } from 'react';
import { FileText, Plus, Printer, Search, Trash2 } from 'lucide-react';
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
import { calcDocumentTotals, calcQuoteTotal } from '@/lib/selectors';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';
import { generateId } from '@/lib/utils';
import type { LineItem, Quotation, QuoteStatus } from '@/types/os';

export default function QuotationsPage() {
  const { toast } = useToast();
  const {
    activeRole,
    quotations,
    clients,
    projects,
    settings,
    addQuotation,
    updateQuotationStatus,
  } = useOSStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [createOpen, setCreateOpen] = useState(false);
  const [previewQuote, setPreviewQuote] = useState<Quotation | null>(null);

  const [clientId, setClientId] = useState(clients[0]?.id ?? '');
  const [projectId, setProjectId] = useState('');
  const [issueDate, setIssueDate] = useState('2026-12-05');
  const [validUntil, setValidUntil] = useState('2027-01-05');
  const [discount, setDiscount] = useState(0);
  const [taxRate, setTaxRate] = useState(settings.defaultTaxRate);
  const [terms, setTerms] = useState('50% advance, 50% on delivery.');
  const [items, setItems] = useState<LineItem[]>([
    { id: 'qi-new-1', description: 'Discovery & System Architecture', quantity: 1, unitPrice: 300000 },
  ]);

  const canManage = hasCapability(activeRole, 'invoices.manage');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quotations.filter((qt) => {
      if (statusFilter !== 'ALL' && qt.status !== statusFilter) return false;
      if (!q) return true;
      const clientName = clients.find((c) => c.id === qt.clientId)?.name ?? '';
      return qt.number.toLowerCase().includes(q) || clientName.toLowerCase().includes(q);
    });
  }, [quotations, clients, search, statusFilter]);

  if (!canManage) {
    return <PermissionDenied />;
  }

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = items.filter((i) => i.description.trim() && i.unitPrice > 0);
    if (validItems.length === 0) return;
    addQuotation({
      clientId,
      projectId: projectId || undefined,
      issueDate,
      validUntil,
      items: validItems,
      discount,
      taxRate,
      terms,
      status: 'Draft',
    });
    setCreateOpen(false);
    toast({ title: 'Quotation created' });
  };

  const draftTotals = calcDocumentTotals(items, discount, taxRate);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Quotations"
        description={`${filtered.length} quotations`}
        actions={
          <Button size="sm" className="h-10" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            New
          </Button>
        }
      />

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search quote # or client..."
          className="h-11 bg-[#F7F7F9]/70 pl-9"
        />
      </div>

      <FilterChips
        value={statusFilter}
        onChange={setStatusFilter}
        options={[
          { label: 'All', value: 'ALL' },
          { label: 'Sent', value: 'Sent' },
          { label: 'Accepted', value: 'Accepted' },
          { label: 'Draft', value: 'Draft' },
          { label: 'Rejected', value: 'Rejected' },
        ]}
      />

      <div className="space-y-2.5">
        {filtered.map((q) => {
          const client = clients.find((c) => c.id === q.clientId);
          return (
            <ListCard key={q.id} onClick={() => setPreviewQuote(q)} showChevron>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-[#20202A]">{q.number}</div>
                  <div className="text-xs text-[#777783]">
                    {client?.name} · Valid until {formatDate(q.validUntil)}
                  </div>
                </div>
                <StatusBadge label={q.status} />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 text-[#777783]">
                  <FileText className="h-3.5 w-3.5" />
                  Tap to preview PDF
                </span>
                <span className="font-semibold tabular-nums text-[#20202A]">
                  {formatCurrency(calcQuoteTotal(q), settings.defaultCurrency)}
                </span>
              </div>
            </ListCard>
          );
        })}
      </div>

      <BottomSheet open={createOpen} onClose={() => setCreateOpen(false)} title="Create Quotation">
        <form onSubmit={handleCreate} className="space-y-3.5">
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
            <Input type="date" className="h-11" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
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
                    { id: generateId('qi'), description: '', quantity: 1, unitPrice: 0 },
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
            Save Quotation
          </Button>
        </form>
      </BottomSheet>

      <Dialog
        open={Boolean(previewQuote)}
        onClose={() => setPreviewQuote(null)}
        title={`Quotation — ${previewQuote?.number ?? ''}`}
        maxWidth="max-w-md"
      >
        {previewQuote && (() => {
          const client = clients.find((c) => c.id === previewQuote.clientId);
          const { subtotal, discount: disc, tax, total } = calcDocumentTotals(
            previewQuote.items,
            previewQuote.discount,
            previewQuote.taxRate
          );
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
                  <div className="font-semibold text-[#70005F]">QUOTATION</div>
                  <div className="font-medium">{previewQuote.number}</div>
                </div>
              </div>

              <div className="flex justify-between">
                <div>
                  <div className="text-[#777783]">Prepared For:</div>
                  <div className="font-semibold text-[#20202A]">{client?.company}</div>
                </div>
                <StatusBadge label={previewQuote.status} />
              </div>

              <div className="divide-y divide-[#EEEEF1] border-y border-[#EEEEF1]">
                {previewQuote.items.map((it) => (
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
              </div>

              <div className="no-print flex items-center gap-2 border-t border-[#EEEEF1] pt-3">
                <Select
                  value={previewQuote.status}
                  onChange={(e) => {
                    const next = e.target.value as QuoteStatus;
                    updateQuotationStatus(previewQuote.id, next);
                    setPreviewQuote({ ...previewQuote, status: next });
                    toast({ title: `Quotation updated to ${next}` });
                  }}
                  className="h-10"
                >
                  <option value="Draft">Draft</option>
                  <option value="Sent">Sent</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Expired">Expired</option>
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
