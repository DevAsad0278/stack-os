'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/badge';
import { FilterChips } from '@/components/ui/filter-chips';
import { ListCard } from '@/components/ui/list-card';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { calcProjectProgress } from '@/lib/selectors';
import { useOSStore } from '@/lib/store/os-store';

export default function ProjectsPage() {
  const { projects, clients, tasks, milestones, team, activeRole } = useOSStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const canManage = hasCapability(activeRole, 'projects.manage');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (p.archived) return false;
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (!q) return true;
      const clientName = clients.find((c) => c.id === p.clientId)?.name ?? '';
      return (
        p.name.toLowerCase().includes(q) ||
        p.reference.toLowerCase().includes(q) ||
        clientName.toLowerCase().includes(q)
      );
    });
  }, [projects, clients, search, statusFilter]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Projects"
        description={`${filtered.length} projects`}
        actions={
          canManage && (
            <Link href="/projects/new">
              <Button size="sm" className="h-10">
                <Plus className="h-4 w-4" />
                New
              </Button>
            </Link>
          )
        }
      />

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search project, ref, client..."
          className="h-11 bg-[#F7F7F9]/70 pl-9"
        />
      </div>

      <FilterChips
        value={statusFilter}
        onChange={setStatusFilter}
        options={[
          { label: 'All', value: 'ALL', count: projects.filter((p) => !p.archived).length },
          { label: 'In Progress', value: 'In Progress' },
          { label: 'Review', value: 'Review' },
          { label: 'Planning', value: 'Planning' },
          { label: 'Completed', value: 'Completed' },
          { label: 'Delivered', value: 'Delivered' },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState title="No projects found" description="Try clearing your search or status filter." />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((p) => {
            const client = clients.find((c) => c.id === p.clientId);
            const manager = team.find((m) => m.id === p.managerId);
            const { percentage } = calcProjectProgress(p, tasks, milestones);
            return (
              <ListCard key={p.id} href={`/projects/${p.id}`} showChevron>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-[#777783]">{p.reference}</div>
                    <div className="truncate text-sm font-semibold text-[#20202A]">{p.name}</div>
                    <div className="truncate text-xs text-[#777783]">{client?.name}</div>
                  </div>
                  <StatusBadge label={p.status} />
                </div>

                <div className="mt-2.5 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F7F7F9]">
                    <div
                      className="h-full rounded-full bg-[#F20B87]"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold tabular-nums">{percentage}%</span>
                </div>

                <div className="mt-2 flex items-center justify-between text-[11px] text-[#777783]">
                  <span>PM: {manager?.name ?? '—'}</span>
                  <span>Due {formatDate(p.targetDeadline)}</span>
                </div>
              </ListCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
