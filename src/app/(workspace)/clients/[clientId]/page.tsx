'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import { Archive, Copy, MessageSquare, Phone, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/ui/dialog';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Select, Textarea } from '@/components/ui/input';
import { EmptyState } from '@/components/ui/empty-state';
import { ListCard } from '@/components/ui/list-card';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { calcInvoiceAmounts } from '@/lib/selectors';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';
import type { ClientActivityType, LeadStage } from '@/types/os';

const TABS = ['Overview', 'Projects', 'Invoices', 'Payments', 'Activity', 'Notes'] as const;
const LEAD_STAGES: LeadStage[] = ['New Lead', 'Contacted', 'Qualified', 'Proposal Sent', 'Won', 'Lost'];

export default function ClientDetailPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = use(params);
  const { toast } = useToast();
  const {
    clients,
    projects,
    invoices,
    payments,
    clientActivities,
    team,
    activeRole,
    settings,
    updateClient,
    archiveClient,
    addClientActivity,
    updateClientLeadStage,
  } = useOSStore();

  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview');
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [actType, setActType] = useState<ClientActivityType>('Note');
  const [actSummary, setActSummary] = useState('');
  const [editNotes, setEditNotes] = useState<string | null>(null);

  const client = clients.find((c) => c.id === clientId);
  if (!client) {
    return (
      <EmptyState
        title="Client not found"
        description="The requested client record does not exist."
        action={
          <Link href="/clients">
            <Button variant="outline">Back to Clients</Button>
          </Link>
        }
      />
    );
  }

  const canManage = hasCapability(activeRole, 'clients.manage');
  const canViewFinance =
    hasCapability(activeRole, 'finance.view') || hasCapability(activeRole, 'invoices.manage');
  const owner = team.find((m) => m.id === client.ownerId);

  const clientProjects = projects.filter((p) => p.clientId === client.id);
  const clientInvoices = invoices.filter((i) => i.clientId === client.id);
  const clientPayments = payments.filter((p) => p.clientId === client.id);
  const activities = clientActivities.filter((a) => a.clientId === client.id);

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`${client.contactPerson} | ${client.email} | ${client.phone}`);
    }
    toast({ title: 'Contact details copied' });
  };

  const handleLogActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actSummary.trim()) return;
    addClientActivity(client.id, actType, actSummary.trim());
    setActSummary('');
    setActivityOpen(false);
    toast({ title: 'Demo activity logged locally' });
  };

  return (
    <div className="space-y-4">
      {/* Profile Header */}
      <Card className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-[#20202A]">{client.name}</h1>
            <p className="text-xs text-[#777783]">
              {client.company} · {client.country}
            </p>
          </div>
          <StatusBadge label={client.status} />
        </div>

        {/* Quick Mobile Actions */}
        <div className="mt-4 grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() =>
              toast({
                title: 'Call action (Demo)',
                description: `Would dial ${client.phone}`,
                variant: 'info',
              })
            }
            className="flex h-12 flex-col items-center justify-center rounded-xl border border-[#EEEEF1] bg-[#F7F7F9]/60 text-[11px] font-medium text-[#20202A]"
          >
            <Phone className="mb-0.5 h-4 w-4 text-[#70005F]" />
            Call
          </button>
          <button
            type="button"
            onClick={() =>
              toast({
                title: 'WhatsApp action (Demo only)',
                description: `No real WhatsApp message sent to ${client.whatsapp}`,
                variant: 'info',
              })
            }
            className="flex h-12 flex-col items-center justify-center rounded-xl border border-[#EEEEF1] bg-[#F7F7F9]/60 text-[11px] font-medium text-[#20202A]"
          >
            <MessageSquare className="mb-0.5 h-4 w-4 text-[#F20B87]" />
            WhatsApp
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="flex h-12 flex-col items-center justify-center rounded-xl border border-[#EEEEF1] bg-[#F7F7F9]/60 text-[11px] font-medium text-[#20202A]"
          >
            <Copy className="mb-0.5 h-4 w-4 text-[#777783]" />
            Copy
          </button>
          <button
            type="button"
            onClick={() => setActivityOpen(true)}
            className="flex h-12 flex-col items-center justify-center rounded-xl border border-[#EEEEF1] bg-[#F7F7F9]/60 text-[11px] font-medium text-[#20202A]"
          >
            <Plus className="mb-0.5 h-4 w-4 text-[#BD078F]" />
            Note
          </button>
        </div>

        {/* Lead Stage Selector */}
        {canManage && (
          <div className="mt-4 border-t border-[#EEEEF1] pt-3">
            <label className="mb-1 block text-[11px] font-medium text-[#777783]">Lead Stage</label>
            <Select
              value={client.leadStage}
              onChange={(e) => {
                const stage = e.target.value as LeadStage;
                updateClientLeadStage(
                  client.id,
                  stage,
                  stage === 'Won' ? 'Active' : stage === 'Lost' ? 'Inactive' : client.status
                );
                toast({ title: `Lead stage moved to ${stage}` });
              }}
              className="h-10"
            >
              {LEAD_STAGES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </Select>
          </div>
        )}
      </Card>

      {/* Segmented Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {TABS.map((t) => {
          if ((t === 'Invoices' || t === 'Payments') && !canViewFinance) return null;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`h-9 shrink-0 rounded-full border px-3.5 text-xs font-medium cursor-pointer ${
                tab === t
                  ? 'border-[#70005F] bg-[#70005F] text-white'
                  : 'border-[#EEEEF1] bg-white text-[#777783]'
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>

      {tab === 'Overview' && (
        <Card className="p-4 space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-xs text-[#777783]">Contact Person</span>
            <span className="font-medium">{client.contactPerson}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs text-[#777783]">Email</span>
            <span className="font-medium">{client.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs text-[#777783]">Phone</span>
            <span className="font-medium">{client.phone}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs text-[#777783]">Owner</span>
            <span className="font-medium">{owner?.name ?? '—'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs text-[#777783]">Source & Type</span>
            <span className="font-medium">
              {client.leadSource} · {client.clientType}
            </span>
          </div>
          <div className="border-t border-[#EEEEF1] pt-3">
            <div className="text-xs text-[#777783]">Address</div>
            <div className="mt-0.5 text-xs font-medium text-[#20202A]">{client.address}</div>
          </div>
          {canManage && client.status !== 'Archived' && (
            <Button
              variant="outline"
              className="mt-2 h-10 w-full justify-center text-red-600"
              onClick={() => setArchiveOpen(true)}
            >
              <Archive className="h-4 w-4" />
              Archive Client
            </Button>
          )}
        </Card>
      )}

      {tab === 'Projects' && (
        <div className="space-y-2.5">
          {clientProjects.length === 0 ? (
            <EmptyState title="No projects" description="No projects linked to this client." />
          ) : (
            clientProjects.map((p) => (
              <ListCard key={p.id} href={`/projects/${p.id}`} showChevron>
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium text-[#20202A]">{p.name}</span>
                  <StatusBadge label={p.status} />
                </div>
                <div className="mt-1 text-xs text-[#777783]">
                  {p.reference} · Due {formatDate(p.targetDeadline)}
                </div>
              </ListCard>
            ))
          )}
        </div>
      )}

      {tab === 'Invoices' && canViewFinance && (
        <div className="space-y-2.5">
          {clientInvoices.length === 0 ? (
            <EmptyState title="No invoices" description="No invoices issued for this client." />
          ) : (
            clientInvoices.map((inv) => {
              const { total, balanceDue } = calcInvoiceAmounts(inv, payments);
              return (
                <ListCard key={inv.id} href="/invoices" showChevron>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#20202A]">{inv.number}</span>
                    <StatusBadge label={inv.status} />
                  </div>
                  <div className="mt-1 flex justify-between text-xs text-[#777783]">
                    <span>Total: {formatCurrency(total, settings.defaultCurrency)}</span>
                    <span>Due: {formatCurrency(balanceDue, settings.defaultCurrency)}</span>
                  </div>
                </ListCard>
              );
            })
          )}
        </div>
      )}

      {tab === 'Payments' && canViewFinance && (
        <div className="space-y-2.5">
          {clientPayments.length === 0 ? (
            <EmptyState title="No payments" description="No payments recorded yet." />
          ) : (
            clientPayments.map((pay) => (
              <ListCard key={pay.id}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-[#20202A]">{pay.receiptNumber}</div>
                    <div className="text-xs text-[#777783]">
                      {formatDate(pay.date)} · {pay.method}
                    </div>
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-emerald-700">
                    {formatCurrency(pay.amount, settings.defaultCurrency)}
                  </span>
                </div>
              </ListCard>
            ))
          )}
        </div>
      )}

      {tab === 'Activity' && (
        <div className="space-y-2">
          {activities.length === 0 ? (
            <EmptyState title="No activities" description="Tap Note above to log an interaction." />
          ) : (
            activities.map((a) => (
              <Card key={a.id} className="p-3.5">
                <div className="flex items-center justify-between">
                  <StatusBadge label={a.type} />
                  <span className="text-[11px] text-[#777783]">{formatDateTime(a.timestamp)}</span>
                </div>
                <p className="mt-1.5 text-sm text-[#20202A]">{a.summary}</p>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === 'Notes' && (
        <Card className="p-4 space-y-3">
          <Textarea
            rows={4}
            disabled={!canManage}
            value={editNotes ?? client.notes}
            onChange={(e) => setEditNotes(e.target.value)}
          />
          {canManage && editNotes !== null && (
            <Button
              className="h-10 w-full justify-center"
              onClick={() => {
                updateClient(client.id, { notes: editNotes });
                setEditNotes(null);
                toast({ title: 'Notes saved' });
              }}
            >
              Save Notes
            </Button>
          )}
        </Card>
      )}

      <BottomSheet open={activityOpen} onClose={() => setActivityOpen(false)} title="Log Activity (Demo)">
        <form onSubmit={handleLogActivity} className="space-y-4">
          <Select value={actType} onChange={(e) => setActType(e.target.value as ClientActivityType)}>
            <option value="Note">Note</option>
            <option value="Call">Call</option>
            <option value="Meeting">Meeting</option>
            <option value="Email">Email</option>
          </Select>
          <Textarea
            rows={3}
            required
            value={actSummary}
            onChange={(e) => setActSummary(e.target.value)}
            placeholder="Write summary..."
          />
          <Button type="submit" className="h-11 w-full justify-center">
            Save Activity
          </Button>
        </form>
      </BottomSheet>

      <ConfirmDialog
        open={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        onConfirm={() => {
          archiveClient(client.id);
          toast({ title: `${client.name} archived` });
        }}
        title="Archive client?"
        message="Archived clients remain linked to historical projects and invoices."
        confirmLabel="Archive"
      />
    </div>
  );
}
