'use client';

import React, { useMemo, useState } from 'react';
import { ExternalLink, FileText, Plus, Search } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/badge';
import { FilterChips } from '@/components/ui/filter-chips';
import { ListCard } from '@/components/ui/list-card';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Input, Select } from '@/components/ui/input';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { uploadToCloudinary } from '@/lib/cloudinary/client';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';
import type { DocumentEntityType, DocumentVisibility } from '@/types/os';

export default function DocumentsPage() {
  const { toast } = useToast();
  const { activeRole, documents, team, addDocument } = useOSStore();

  const [search, setSearch] = useState('');
  const [entityFilter, setEntityFilter] = useState('ALL');
  const [addOpen, setAddOpen] = useState(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [entityType, setEntityType] = useState<DocumentEntityType>('Company');
  const [entityLabel, setEntityLabel] = useState('Company Files');
  const [visibility, setVisibility] = useState<DocumentVisibility>('All Team');
  const [uploading, setUploading] = useState(false);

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

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;
    setUploading(true);
    try {
      const uploaded = await uploadToCloudinary(selectedFile, 'document');
      const kb = Math.max(1, Math.round(uploaded.bytes / 1024));
      addDocument({
        fileName: selectedFile.name,
        fileType: uploaded.format,
        sizeLabel: kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`,
        entityType,
        entityLabel: entityLabel.trim() || entityType,
        visibility,
        fileUrl: uploaded.secureUrl,
      });
      setSelectedFile(null);
      setAddOpen(false);
      toast({ title: 'Document uploaded to Cloudinary' });
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : 'Upload failed',
        variant: 'error',
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Documents"
        description="Files & records stored on Cloudinary"
        actions={
          <Button size="sm" className="h-10" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Upload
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

      {visibleDocs.length === 0 ? (
        <EmptyState title="No documents yet" description="Upload a file to store it on Cloudinary." />
      ) : (
        <div className="space-y-2.5">
          {visibleDocs.map((d) => {
            const uploader = team.find((m) => m.id === d.uploadedBy);
            return (
              <ListCard
                key={d.id}
                onClick={d.fileUrl ? () => window.open(d.fileUrl, '_blank', 'noopener,noreferrer') : undefined}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <FileText className="h-5 w-5 shrink-0 text-[#70005F]" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-semibold text-[#20202A]">
                          {d.fileName}
                        </span>
                        {d.fileUrl && <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#BD078F]" />}
                      </div>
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
      )}

      <BottomSheet open={addOpen} onClose={() => setAddOpen(false)} title="Upload Document to Cloudinary">
        <form onSubmit={handleUpload} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#20202A]">Select File *</label>
            <input
              type="file"
              required
              onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
              className="block w-full text-xs text-[#777783] file:mr-3 file:rounded-lg file:border-0 file:bg-[#F7F7F9] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#70005F]"
            />
          </div>
          <Select
            value={entityType}
            onChange={(e) => setEntityType(e.target.value as DocumentEntityType)}
            className="h-11"
          >
            <option value="Company">Company</option>
            <option value="Client">Client</option>
            <option value="Project">Project</option>
            <option value="Invoice">Invoice</option>
            <option value="Employee">Employee</option>
          </Select>
          <Input
            className="h-11"
            value={entityLabel}
            onChange={(e) => setEntityLabel(e.target.value)}
            placeholder="Related record label"
          />
          <Select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value as DocumentVisibility)}
            className="h-11"
          >
            <option value="All Team">All Team</option>
            <option value="Managers">Managers</option>
            <option value="Finance & CEO">Finance & CEO</option>
            <option value="CEO Only">CEO Only</option>
          </Select>
          <Button type="submit" disabled={uploading || !selectedFile} className="h-11 w-full justify-center">
            {uploading ? 'Uploading...' : 'Upload File'}
          </Button>
        </form>
      </BottomSheet>
    </div>
  );
}
