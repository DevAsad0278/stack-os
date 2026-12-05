'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, SlidersHorizontal } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/badge';
import { FilterChips } from '@/components/ui/filter-chips';
import { ListCard } from '@/components/ui/list-card';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { EmptyState } from '@/components/ui/empty-state';
import { hasCapability } from '@/lib/permissions';
import { useOSStore } from '@/lib/store/os-store';

export default function ClientsPage() {
  const { clients, projects, team, activeRole } = useOSStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [ownerFilter, setOwnerFilter] = useState('ALL');
  const [filterOpen, setFilterOpen] = useState(false);

  const canManage = hasCapability(activeRole, 'clients.manage');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (ownerFilter !== 'ALL' && c.ownerId !== ownerFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
      );
    });
  }, [clients, search, statusFilter, ownerFilter]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Clients"
        description={`${filtered.length} records`}
        actions={
          <>
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EEEEF1] bg-white text-[#20202A]"
              aria-label="Filter clients"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
            {canManage && (
              <Link href="/clients/new">
                <Button size="sm" className="h-10">
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </Link>
            )}
          </>
        }
      />

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, company, email, phone..."
          className="h-11 bg-[#F7F7F9]/70 pl-9"
        />
      </div>

      <FilterChips
        value={statusFilter}
        onChange={setStatusFilter}
        options={[
          { label: 'All', value: 'ALL', count: clients.length },
          { label: 'Active', value: 'Active' },
          { label: 'Prospect', value: 'Prospect' },
          { label: 'Lead', value: 'Lead' },
          { label: 'Archived', value: 'Archived' },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No clients found"
          description="Adjust your search or status filter."
          action={
            canManage ? (
              <Link href="/clients/new">
                <Button size="sm">Add Client</Button>
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((c) => {
            const owner = team.find((m) => m.id === c.ownerId);
            const activeProjects = projects.filter(
              (p) => p.clientId === c.id && p.status !== 'Delivered' && p.status !== 'Cancelled'
            ).length;
            return (
              <ListCard key={c.id} href={`/clients/${c.id}`} showChevron>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[#20202A]">{c.name}</div>
                    <div className="truncate text-xs text-[#777783]">{c.contactPerson}</div>
                  </div>
                  <StatusBadge label={c.status} />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[#777783]">
                  <span>Owner: {owner?.name ?? '—'}</span>
                  <span className="font-medium text-[#20202A]">{activeProjects} active projects</span>
                </div>
              </ListCard>
            );
          })}
        </div>
      )}

      <BottomSheet open={filterOpen} onClose={() => setFilterOpen(false)} title="Filter by Owner">
        <div className="space-y-3">
          <Select value={ownerFilter} onChange={(e) => setOwnerFilter(e.target.value)} className="h-11">
            <option value="ALL">All Owners</option>
            {team.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </Select>
          <Button className="h-11 w-full justify-center" onClick={() => setFilterOpen(false)}>
            Apply Filter
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
