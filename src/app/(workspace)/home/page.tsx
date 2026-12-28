'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { CalendarRange, GraduationCap, Plus, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/badge';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { ListCard } from '@/components/ui/list-card';
import { UserAvatar } from '@/components/ui/user-avatar';
import { formatCompactCurrency, formatCurrency, formatDate, isOverdueDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { calcFinanceSummary, calcProjectProgress } from '@/lib/selectors';
import { useOSStore } from '@/lib/store/os-store';

type PeriodFilter = 'month' | 'last_month' | 'quarter' | 'all';

export default function MobileHomePage() {
  const {
    currentUser,
    activeRole,
    clients,
    projects,
    milestones,
    tasks,
    income,
    expenses,
    invoices,
    payments,
    activityLog,
    team,
    settings,
  } = useOSStore();

  const [period, setPeriod] = useState<PeriodFilter>('month');
  const [filterOpen, setFilterOpen] = useState(false);
  const [studentForms, setStudentForms] = useState<
    Array<{
      id: string;
      studentName: string;
      studentClass: string;
      phoneNumber: string;
      status: string;
      createdAt: string;
    }>
  >([]);

  const isCeo = activeRole === 'CEO';

  useEffect(() => {
    if (!isCeo) return;
    fetch('/api/student-forms', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { submissions?: typeof studentForms } | null) => {
        if (d?.submissions) setStudentForms(d.submissions);
      })
      .catch(() => {});
  }, [isCeo]);

  const canViewFinance = hasCapability(activeRole, 'finance.view');
  const canManageClients = hasCapability(activeRole, 'clients.manage');
  const canManageProjects = hasCapability(activeRole, 'projects.manage');

  const activeClients = clients.filter((c) => c.status === 'Active').length;
  const runningProjects = projects.filter(
    (p) => !p.archived && (p.status === 'In Progress' || p.status === 'Review' || p.status === 'Planning')
  );
  const myOpenTasks = tasks.filter((t) =>
    activeRole === 'Team Member' ? t.assigneeId === currentUser.id && t.status !== 'Done' : t.status !== 'Done'
  );
  const overdueTasks = myOpenTasks.filter((t) => isOverdueDate(t.dueDate));

  const finance = useMemo(
    () => calcFinanceSummary(income, expenses, invoices, payments, period),
    [income, expenses, invoices, payments, period]
  );

  const periodLabel =
    period === 'month'
      ? 'Dec 2026'
      : period === 'last_month'
      ? 'Nov 2026'
      : period === 'quarter'
      ? 'Q4 2026'
      : 'All Time';

  const summaryCards = [
    { label: 'Active Clients', value: String(activeClients), sub: 'CRM accounts', href: '/clients' },
    { label: 'Running Projects', value: String(runningProjects.length), sub: `${projects.filter((p) => p.status === 'Review').length} in review`, href: '/projects' },
    { label: 'Open Tasks', value: String(myOpenTasks.length), sub: `${overdueTasks.length} overdue`, href: '/tasks' },
    ...(canViewFinance
      ? [
          {
            label: `Revenue (${periodLabel})`,
            value: formatCompactCurrency(finance.revenueReceived, settings.defaultCurrency),
            sub: 'Confirmed income',
            href: '/finance',
          },
          {
            label: `Expenses (${periodLabel})`,
            value: formatCompactCurrency(finance.expensesPaid, settings.defaultCurrency),
            sub: 'Confirmed paid',
            href: '/expenses',
          },
          {
            label: 'Outstanding',
            value: formatCompactCurrency(finance.outstandingReceivables, settings.defaultCurrency),
            sub: 'Issued invoices due',
            href: '/invoices',
          },
        ]
      : []),
  ];

  const projectsNeedingAttention = runningProjects
    .filter((p) => p.priority === 'Urgent' || p.priority === 'High' || p.status === 'Review')
    .slice(0, 3);

  const upcomingDeadlines = [...runningProjects]
    .sort((a, b) => a.targetDeadline.localeCompare(b.targetDeadline))
    .slice(0, 3);

  return (
    <div className="min-w-0 w-full space-y-5">
      {/* Greeting Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <UserAvatar
            name={currentUser.name}
            avatarInitials={currentUser.avatarInitials}
            avatarUrl={currentUser.avatarUrl}
            size="md"
          />
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-[#20202A]">
              Hi, {currentUser.name.split(' ')[0]}
            </h1>
            <p className="text-xs text-[#777783]">05 Dec 2026 · {activeRole} (Sample)</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#EEEEF1] bg-[#F7F7F9] px-3 text-xs font-medium text-[#20202A]"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#70005F]" />
          {periodLabel}
        </button>
      </div>

      {/* Horizontal Scrollable KPI Cards */}
      <div className="flex w-full max-w-full gap-3 overflow-x-auto pb-1 no-scrollbar">
        {summaryCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="w-36 shrink-0 rounded-xl border border-[#EEEEF1] bg-white p-3.5 transition-colors hover:border-[#BD078F]/40"
          >
            <div className="text-[11px] font-medium text-[#777783] truncate">{card.label}</div>
            <div className="mt-1.5 text-lg font-semibold tabular-nums text-[#20202A]">
              {card.value}
            </div>
            <div className="mt-0.5 text-[11px] text-[#777783] truncate">{card.sub}</div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="flex w-full max-w-full gap-2 overflow-x-auto pb-1 no-scrollbar">
        {canManageClients && (
          <Link href="/clients/new" className="shrink-0">
            <Button size="sm" variant="outline">
              <Plus className="h-3.5 w-3.5" />
              Add Client
            </Button>
          </Link>
        )}
        {canManageProjects && (
          <Link href="/projects/new" className="shrink-0">
            <Button size="sm" variant="outline">
              <Plus className="h-3.5 w-3.5" />
              New Project
            </Button>
          </Link>
        )}
        <Link href="/tasks?new=1" className="shrink-0">
          <Button size="sm">
            <Plus className="h-3.5 w-3.5" />
            New Task
          </Button>
        </Link>
      </div>

      {/* Priority Tasks */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#20202A]">Priority Tasks</h2>
          <Link href="/tasks" className="text-xs font-medium text-[#BD078F]">
            See all
          </Link>
        </div>
        <div className="space-y-2">
          {myOpenTasks.slice(0, 3).map((t) => {
            const overdue = isOverdueDate(t.dueDate);
            return (
              <ListCard key={t.id} href="/tasks" showChevron>
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium text-[#20202A]">{t.title}</span>
                  <StatusBadge label={t.priority} />
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs text-[#777783]">
                  <span>{projects.find((p) => p.id === t.projectId)?.name ?? 'Internal'}</span>
                  <span>·</span>
                  <span className={overdue ? 'font-semibold text-red-600' : ''}>
                    Due {formatDate(t.dueDate)}
                  </span>
                </div>
              </ListCard>
            );
          })}
        </div>
      </section>

      {/* Projects Needing Attention */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#20202A]">Projects Needing Attention</h2>
          <Link href="/projects" className="text-xs font-medium text-[#BD078F]">
            See all
          </Link>
        </div>
        <div className="space-y-2">
          {projectsNeedingAttention.map((p) => {
            const { percentage } = calcProjectProgress(p, tasks, milestones);
            return (
              <ListCard key={p.id} href={`/projects/${p.id}`} showChevron>
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium text-[#20202A]">{p.name}</span>
                  <StatusBadge label={p.status} />
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F7F7F9]">
                    <div
                      className="h-full rounded-full bg-[#F20B87]"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold tabular-nums">{percentage}%</span>
                </div>
              </ListCard>
            );
          })}
        </div>
      </section>

      {/* Upcoming Deadlines */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#20202A]">Upcoming Deadlines</h2>
          <Link href="/calendar" className="text-xs font-medium text-[#BD078F]">
            Calendar
          </Link>
        </div>
        <div className="space-y-2">
          {upcomingDeadlines.map((p) => (
            <ListCard key={p.id} href={`/projects/${p.id}`} showChevron>
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-medium text-[#20202A]">{p.name}</span>
                <span className="text-xs font-medium text-[#777783]">
                  {formatDate(p.targetDeadline)}
                </span>
              </div>
            </ListCard>
          ))}
        </div>
      </section>

      {/* Recent Payments (Authorized roles only) */}
      {canViewFinance && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#20202A]">Recent Payments</h2>
            <Link href="/finance" className="text-xs font-medium text-[#BD078F]">
              Finance
            </Link>
          </div>
          <div className="space-y-2">
            {payments.slice(0, 3).map((pay) => (
              <ListCard key={pay.id} href="/invoices">
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-[#20202A]">
                      {clients.find((c) => c.id === pay.clientId)?.name ?? 'Client'}
                    </div>
                    <div className="truncate text-xs text-[#777783]">
                      {pay.receiptNumber} · {formatDate(pay.date)}
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-emerald-700">
                    {formatCurrency(pay.amount, settings.defaultCurrency)}
                  </span>
                </div>
              </ListCard>
            ))}
          </div>
        </section>
      )}

      {/* CEO Student Form Submissions */}
      {isCeo && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[#20202A]">
              <GraduationCap className="h-4 w-4 text-[#70005F]" />
              Student Forms ({studentForms.length})
            </h2>
            <Link href="/student-forms" className="text-xs font-medium text-[#BD078F]">
              View All
            </Link>
          </div>
          {studentForms.length === 0 ? (
            <ListCard href="/student-forms">
              <div className="text-xs text-[#777783]">
                No student submissions yet. Share <span className="font-medium text-[#20202A]">app.stackfellows.com/form</span>.
              </div>
            </ListCard>
          ) : (
            <div className="space-y-2">
              {studentForms.slice(0, 3).map((sub) => (
                <ListCard key={sub.id} href="/student-forms" showChevron>
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-[#20202A]">
                        {sub.studentName}
                      </div>
                      <div className="truncate text-xs text-[#777783]">
                        {sub.studentClass} · {sub.phoneNumber}
                      </div>
                    </div>
                    <StatusBadge label={sub.status} />
                  </div>
                </ListCard>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Recent Activity */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold text-[#20202A]">Recent Activity</h2>
        <div className="divide-y divide-[#EEEEF1] overflow-hidden rounded-xl border border-[#EEEEF1] bg-white">
          {activityLog.slice(0, 4).map((act) => {
            const actor = team.find((m) => m.id === act.actorId);
            return (
              <div key={act.id} className="p-3.5">
                <div className="break-words text-xs font-medium text-[#20202A]">{act.summary}</div>
                <div className="mt-0.5 text-[11px] text-[#777783]">
                  {actor?.name ?? 'System'} · {act.action}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Date Range Bottom Sheet */}
      <BottomSheet open={filterOpen} onClose={() => setFilterOpen(false)} title="Select Date Range">
        <div className="space-y-2">
          {[
            { label: 'This Month (Dec 2026)', value: 'month' as const },
            { label: 'Last Month (Nov 2026)', value: 'last_month' as const },
            { label: 'This Quarter (Q4 2026)', value: 'quarter' as const },
            { label: 'All Time', value: 'all' as const },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                setPeriod(opt.value);
                setFilterOpen(false);
              }}
              className={`flex h-12 w-full items-center justify-between rounded-xl border px-4 text-sm font-medium cursor-pointer ${
                period === opt.value
                  ? 'border-[#F20B87] bg-[#F20B87]/10 text-[#BD078F]'
                  : 'border-[#EEEEF1] bg-white text-[#20202A]'
              }`}
            >
              <span>{opt.label}</span>
              <CalendarRange className="h-4 w-4 opacity-60" />
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
}
