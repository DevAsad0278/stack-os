'use client';

import React, { useMemo } from 'react';
import { Download } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/badge';
import { ListCard } from '@/components/ui/list-card';
import { formatCompactCurrency, formatCurrency } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import {
  buildMonthlyCashflowSeries,
  calcInvoiceAmounts,
  calcProjectProgress,
} from '@/lib/selectors';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';

export default function ReportsPage() {
  const { toast } = useToast();
  const {
    activeRole,
    currentUser,
    clients,
    projects,
    tasks,
    milestones,
    team,
    income,
    expenses,
    invoices,
    payments,
    settings,
  } = useOSStore();

  const canSeeFinance =
    hasCapability(activeRole, 'reports.finance') || hasCapability(activeRole, 'reports.company');
  const canSeeProjects =
    hasCapability(activeRole, 'reports.projects') || hasCapability(activeRole, 'reports.company');

  const cashflow = useMemo(() => buildMonthlyCashflowSeries(income, expenses), [income, expenses]);

  const wonClients = clients.filter((c) => c.leadStage === 'Won').length;
  const conversionRate = clients.length > 0 ? Math.round((wonClients / clients.length) * 100) : 0;

  const teamTaskStats = useMemo(() => {
    const members =
      activeRole === 'Team Member' ? team.filter((m) => m.id === currentUser.id) : team;
    return members.map((m) => {
      const assigned = tasks.filter((t) => t.assigneeId === m.id);
      const done = assigned.filter((t) => t.status === 'Done').length;
      return { member: m, total: assigned.length, done };
    });
  }, [team, tasks, activeRole, currentUser.id]);

  const exportCsv = () => {
    const rows = [
      ['Report', 'Metric', 'Value'],
      ['CRM', 'Lead Conversion %', `${conversionRate}%`],
      ['Projects', 'Total Projects', String(projects.length)],
      ...(canSeeFinance
        ? cashflow.map((m) => ['Cashflow', m.month, `Income ${m.income} / Expenses ${m.expenses}`])
        : []),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stack-fellows-mobile-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Report exported to CSV' });
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Reports"
        description={`Scoped for ${activeRole} (Sample)`}
        actions={
          <Button variant="outline" size="sm" className="h-10" onClick={exportCsv}>
            <Download className="h-4 w-4" />
            CSV
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-2.5">
        <Card className="p-3.5">
          <div className="text-[11px] text-[#777783]">Lead Conversion</div>
          <div className="mt-1 text-lg font-semibold tabular-nums">{conversionRate}%</div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] text-[#777783]">Tasks Done</div>
          <div className="mt-1 text-lg font-semibold tabular-nums">
            {tasks.filter((t) => t.status === 'Done').length}/{tasks.length}
          </div>
        </Card>
        {canSeeFinance && (
          <Card className="col-span-2 p-3.5">
            <div className="text-[11px] text-[#777783]">Q4 Net Cash Movement</div>
            <div className="mt-1 text-lg font-semibold tabular-nums text-[#70005F]">
              {formatCurrency(
                cashflow.reduce((s, c) => s + c.net, 0),
                settings.defaultCurrency
              )}
            </div>
          </Card>
        )}
      </div>

      {canSeeFinance && (
        <section className="space-y-2.5">
          <h2 className="text-sm font-semibold text-[#20202A]">Project Financials</h2>
          {projects.map((p) => {
            const invs = invoices.filter(
              (i) => i.projectId === p.id && i.status !== 'Draft' && i.status !== 'Void'
            );
            const received = invs.reduce((s, i) => s + calcInvoiceAmounts(i, payments).amountPaid, 0);
            const cost = expenses
              .filter((e) => e.projectId === p.id && e.status === 'Confirmed')
              .reduce((s, e) => s + e.amount, 0);
            return (
              <ListCard key={p.id} href={`/projects/${p.id}`} showChevron>
                <div className="text-sm font-semibold text-[#20202A]">{p.name}</div>
                <div className="mt-1.5 grid grid-cols-3 gap-2 text-[11px]">
                  <div>
                    <div className="text-[#777783]">Budget</div>
                    <div className="font-semibold tabular-nums">
                      {formatCompactCurrency(p.budget, settings.defaultCurrency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#777783]">Received</div>
                    <div className="font-semibold tabular-nums text-emerald-700">
                      {formatCompactCurrency(received, settings.defaultCurrency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#777783]">Expenses</div>
                    <div className="font-semibold tabular-nums">
                      {formatCompactCurrency(cost, settings.defaultCurrency)}
                    </div>
                  </div>
                </div>
              </ListCard>
            );
          })}
        </section>
      )}

      {canSeeProjects && (
        <section className="space-y-2.5">
          <h2 className="text-sm font-semibold text-[#20202A]">Project Delivery</h2>
          {projects.map((p) => {
            const { percentage, basis } = calcProjectProgress(p, tasks, milestones);
            return (
              <ListCard key={p.id} href={`/projects/${p.id}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium text-[#20202A]">{p.name}</span>
                  <StatusBadge label={p.status} />
                </div>
                <div className="mt-1 flex justify-between text-xs text-[#777783]">
                  <span>{basis}</span>
                  <span className="font-semibold text-[#20202A]">{percentage}%</span>
                </div>
              </ListCard>
            );
          })}
        </section>
      )}

      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold text-[#20202A]">Team Task Completion</h2>
        {teamTaskStats.map(({ member, total, done }) => (
          <ListCard key={member.id} href={`/team/${member.id}`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-[#20202A]">{member.name}</div>
                <div className="text-xs text-[#777783]">{member.department}</div>
              </div>
              <span className="text-xs font-semibold tabular-nums text-[#20202A]">
                {done} / {total} done
              </span>
            </div>
          </ListCard>
        ))}
      </section>
    </div>
  );
}
