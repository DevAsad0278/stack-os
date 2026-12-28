import React from 'react';
import { cn } from '@/lib/utils';

type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'magenta' | 'purple';

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-[#F7F7F9] text-[#777783] border-[#EEEEF1]',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  danger: 'bg-red-50 text-red-700 border-red-200',
  magenta: 'bg-[#F20B87]/10 text-[#BD078F] border-[#F20B87]/20',
  purple: 'bg-[#70005F]/10 text-[#70005F] border-[#70005F]/20',
};

const STATUS_MAP: Record<string, BadgeTone> = {
  Active: 'success',
  Done: 'success',
  Completed: 'success',
  Delivered: 'success',
  Paid: 'success',
  Confirmed: 'success',
  Accepted: 'success',
  Approved: 'success',
  Won: 'success',

  'In Progress': 'magenta',
  New: 'magenta',
  Reviewed: 'purple',
  Internship: 'purple',
  Issued: 'purple',
  Sent: 'purple',
  Prospect: 'purple',
  Qualified: 'purple',
  'Proposal Sent': 'purple',

  Review: 'warning',
  'In Review': 'warning',
  'Partially Paid': 'warning',
  Pending: 'warning',
  Planning: 'warning',
  'On Leave': 'warning',
  'On Hold': 'warning',
  Lead: 'neutral',
  'New Lead': 'neutral',
  Contacted: 'neutral',
  'To Do': 'neutral',
  Draft: 'neutral',
  Inactive: 'neutral',
  Archived: 'neutral',

  Overdue: 'danger',
  Blocked: 'danger',
  Urgent: 'danger',
  Cancelled: 'danger',
  Void: 'danger',
  Voided: 'danger',
  Rejected: 'danger',
  Expired: 'danger',
  Lost: 'danger',

  High: 'warning',
  Medium: 'neutral',
  Low: 'neutral',
};

export function StatusBadge({
  label,
  tone,
  className,
}: {
  label: string;
  tone?: BadgeTone;
  className?: string;
}) {
  const resolved = tone ?? STATUS_MAP[label] ?? 'neutral';
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap',
        TONES[resolved],
        className
      )}
    >
      {label}
    </span>
  );
}
