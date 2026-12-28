'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Copy, ExternalLink, GraduationCap, Phone, Search, ShieldAlert, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/badge';
import { FilterChips } from '@/components/ui/filter-chips';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDateTime } from '@/lib/formatters';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';

type SubmissionStatus = 'New' | 'Reviewed' | 'Contacted';

interface StudentSubmission {
  id: string;
  studentName: string;
  studentClass: string;
  phoneNumber: string;
  description: string;
  status: SubmissionStatus;
  createdAt: string;
}

export default function StudentFormsPage() {
  const { activeRole } = useOSStore();
  const { toast } = useToast();

  const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | SubmissionStatus>('ALL');

  const isCeo = activeRole === 'CEO';

  const loadSubmissions = useCallback(async () => {
    if (!isCeo) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch('/api/student-forms', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { submissions?: StudentSubmission[] };
        setSubmissions(data.submissions ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [isCeo]);

  useEffect(() => {
    void loadSubmissions();
  }, [loadSubmissions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return submissions.filter((s) => {
      if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.studentName.toLowerCase().includes(q) ||
        s.studentClass.toLowerCase().includes(q) ||
        s.phoneNumber.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    });
  }, [submissions, search, statusFilter]);

  const handleCopyFormLink = () => {
    const url =
      typeof window !== 'undefined'
        ? `${window.location.origin}/form`
        : 'https://app.stackfellows.com/form';
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(url);
    }
    toast({ title: 'Public form link copied', description: url });
  };

  const handleStatusChange = async (id: string, status: SubmissionStatus) => {
    setSubmissions((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    const res = await fetch(`/api/student-forms/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast({ title: `Marked as ${status}` });
    } else {
      toast({ title: 'Failed to update status', variant: 'error' });
      void loadSubmissions();
    }
  };

  const handleDelete = async (id: string) => {
    setSubmissions((prev) => prev.filter((s) => s.id !== id));
    const res = await fetch(`/api/student-forms/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast({ title: 'Submission deleted' });
    } else {
      toast({ title: 'Failed to delete', variant: 'error' });
      void loadSubmissions();
    }
  };

  if (!isCeo) {
    return (
      <EmptyState
        icon={<ShieldAlert className="h-7 w-7 text-[#70005F]" />}
        title="CEO Access Only"
        description="Student form submissions are restricted to the CEO dashboard."
        action={
          <Link href="/home">
            <Button variant="outline">Back to Home</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Student Forms"
        description={`${submissions.length} submissions · Public link: /form`}
        actions={
          <>
            <Button variant="outline" size="sm" className="h-10" onClick={handleCopyFormLink}>
              <Copy className="h-3.5 w-3.5" />
              Copy Link
            </Button>
            <Link href="/form" target="_blank">
              <Button size="sm" className="h-10">
                <ExternalLink className="h-3.5 w-3.5" />
                Open Form
              </Button>
            </Link>
          </>
        }
      />

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search student name, class, or phone..."
          className="h-11 bg-[#F7F7F9]/70 pl-9"
        />
      </div>

      <FilterChips
        value={statusFilter}
        onChange={(v) => setStatusFilter(v as 'ALL' | SubmissionStatus)}
        options={[
          { label: 'All', value: 'ALL', count: submissions.length },
          { label: 'New', value: 'New', count: submissions.filter((s) => s.status === 'New').length },
          {
            label: 'Reviewed',
            value: 'Reviewed',
            count: submissions.filter((s) => s.status === 'Reviewed').length,
          },
          {
            label: 'Contacted',
            value: 'Contacted',
            count: submissions.filter((s) => s.status === 'Contacted').length,
          },
        ]}
      />

      {loading ? (
        <Card className="p-6 text-center text-xs text-[#777783]">Loading submissions...</Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="h-7 w-7 text-[#70005F]" />}
          title="No student submissions yet"
          description="Share app.stackfellows.com/form with students to collect responses here."
          action={
            <Button size="sm" onClick={handleCopyFormLink}>
              <Copy className="h-3.5 w-3.5" />
              Copy Form Link
            </Button>
          }
        />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((s) => (
            <Card key={s.id} className="p-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-[#20202A]">
                    {s.studentName}
                  </div>
                  <div className="text-xs text-[#777783]">
                    Class: <span className="font-medium text-[#20202A]">{s.studentClass}</span>
                  </div>
                </div>
                <StatusBadge label={s.status} />
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <a
                  href={`tel:${s.phoneNumber}`}
                  className="inline-flex items-center gap-1.5 font-medium text-[#70005F] hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {s.phoneNumber}
                </a>
                <span className="text-[11px] text-[#777783]">{formatDateTime(s.createdAt)}</span>
              </div>

              {s.description && (
                <p className="rounded-lg bg-[#F7F7F9] p-2.5 text-xs text-[#20202A] whitespace-pre-wrap">
                  {s.description}
                </p>
              )}

              <div className="flex items-center justify-between gap-2 pt-1">
                <Select
                  aria-label="Submission status"
                  value={s.status}
                  onChange={(e) => void handleStatusChange(s.id, e.target.value as SubmissionStatus)}
                  className="h-9 flex-1 text-xs"
                >
                  <option value="New">New</option>
                  <option value="Reviewed">Reviewed</option>
                  <option value="Contacted">Contacted</option>
                </Select>
                <button
                  type="button"
                  aria-label={`Delete ${s.studentName}`}
                  onClick={() => void handleDelete(s.id)}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#EEEEF1] text-[#777783] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
