'use client';

import React, { useMemo, useState } from 'react';
import { FileText, Plus, Search } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/badge';
import { FilterChips } from '@/components/ui/filter-chips';
import { ListCard } from '@/components/ui/list-card';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Input, Select } from '@/components/ui/input';
import { formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';
import type { DocumentEntityType, DocumentVisibility } from '@/types/os';

export default function DocumentsPage() {
  const { toast } = useToast();
  const { activeRole, documents, team, addDocument } = useOSStore();

  const [search, setSearch] = useState('');
  const [entityFilter, setEntityFilter] = useState('ALL');
  const [addOpen, setAddOpen] = useState(false);

  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState('PDF');
  const [entityType, setEntityType] = useState<DocumentEntityType>('Company');
  const [entityLabel, setEntityLabel] = useState('Company Policies');
  const [visibility, setVisibility] = useState<DocumentVisibility>('All Team');

  const visibleDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((d) => {
      if (d.visibility === 'CEO Only' && activeRole !== 'CEO') return false;
      if (d.visibility === 'Finance & CEO' && !hasCapability(activeRole, 'finance.view')) return false;
      if (
        d.visibility === 'Managers' &&
        activeRole !== 'CEO' &&
        activeRole !== 'Project Manager' &&
        activeRole !== 'Finance Manager'
      ) {
        return false;
      }
      if (entityFilter !== 'ALL' && d.entityType !== entityFilter) return false;
      if (!q) return true;
      return d.fileName.toLowerCase().includes(q) || d.entityLabel.toLowerCase().includes(q);
    });
  }, [documents, activeRole, search, entityFilter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName.trim()) return;
    addDocument({
      fileName: fileName.trim(),
      fileType,
      sizeLabel: '420 KB (Sample)',
      entityType,
      entityLabel: entityLabel.trim() || entityType,
      visibility,
    });
    setFileName('');
    setAddOpen(false);
    toast({ title: 'Sample document added' });
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Documents"
        description="Sample file records by category"
        actions={
          <Button size="sm" className="h-10" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Add
          </Button>
        }
      />

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search files..."
          className="h-11 bg-[#F7F7F9]/70 pl-9"
        />
      </div>

      <FilterChips
        value={entityFilter}
        onChange={setEntityFilter}
        options={[
          { label: 'All', value: 'ALL' },
          { label: 'Client', value: 'Client' },
          { label: 'Project', value: 'Project' },
          { label: 'Invoice', value: 'Invoice' },
          { label: 'Employee', value: 'Employee' },
          { label: 'Company', value: 'Company' },
        ]}
      />

      <div className="space-y-2.5">
        {visibleDocs.map((d) => {
          const uploader = team.find((m) => m.id === d.uploadedBy);
          return (
            <ListCard key={d.id}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="h-5 w-5 shrink-0 text-[#70005F]" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[#20202A]">{d.fileName}</div>
                    <div className="truncate text-xs text-[#777783]">
                      {d.entityLabel} · {d.fileType} · {d.sizeLabel}
                    </div>
                  </div>
                </div>
                <StatusBadge label={d.visibility} />
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-[#777783]">
                <span>By {uploader?.name ?? '—'}</span>
                <span>{formatDate(d.uploadDate)}</span>
              </div>
            </ListCard>
          );
        })}
      </div>

      <BottomSheet open={addOpen} onClose={() => setAddOpen(false)} title="Add Sample Document">
        <form onSubmit={handleAdd} className="space-y-3.5">
          <Input required className="h-11" value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="File name *" />
          <div className="grid grid-cols-2 gap-2.5">
            <Select value={fileType} onChange={(e) => setFileType(e.target.value)} className="h-11">
              <option value="PDF">PDF</option>
              <option value="DOCX">DOCX</option>
              <option value="XLSX">XLSX</option>
              <option value="PNG">PNG</option>
            </Select>
            <Select value={entityType} onChange={(e) => setEntityType(e.target.value as DocumentEntityType)} className="h-11">
              <option value="Company">Company</option>
              <option value="Client">Client</option>
              <option value="Project">Project</option>
              <option value="Invoice">Invoice</option>
              <option value="Employee">Employee</option>
            </Select>
          </div>
          <Input className="h-11" value={entityLabel} onChange={(e) => setEntityLabel(e.target.value)} placeholder="Related record label" />
          <Select value={visibility} onChange={(e) => setVisibility(e.target.value as DocumentVisibility)} className="h-11">
            <option value="All Team">All Team</option>
            <option value="Managers">Managers</option>
            <option value="Finance & CEO">Finance & CEO</option>
            <option value="CEO Only">CEO Only</option>
          </Select>
          <Button type="submit" className="h-11 w-full justify-center">Add Sample File</Button>
        </form>
      </BottomSheet>
    </div>
  );
}
