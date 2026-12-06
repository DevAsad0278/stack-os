'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDateTime } from '@/lib/formatters';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';

export default function NotificationsPage() {
  const { toast } = useToast();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useOSStore();
  const [typeFilter, setTypeFilter] = useState('ALL');

  const filtered = useMemo(() => {
    return notifications.filter((n) => typeFilter === 'ALL' || n.type === typeFilter);
  }, [notifications, typeFilter]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Notifications"
        description="In-app alerts for tasks, project deadlines, invoices and leave approvals."
        actions={
          <>
            <Select
              aria-label="Filter notifications"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-36"
            >
              <option value="ALL">All Types</option>
              <option value="Task">Tasks</option>
              <option value="Project">Projects</option>
              <option value="Finance">Finance</option>
              <option value="HR">HR</option>
            </Select>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                markAllNotificationsRead();
                toast({ title: 'All notifications marked as read' });
              }}
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </Button>
          </>
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No notifications"
          description="You are all caught up."
          icon={<Bell className="h-5 w-5" />}
        />
      ) : (
        <Card className="divide-y divide-[#EEEEF1]">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`space-y-2.5 px-4 py-4 ${
                !n.read ? 'bg-[#F20B87]/[0.03]' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-[#F20B87]" />}
                  <StatusBadge label={n.type} />
                  <span className="text-sm font-semibold text-[#20202A]">{n.title}</span>
                </div>
                <span className="shrink-0 text-[11px] text-[#777783]">
                  {formatDateTime(n.createdAt)}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#777783]">{n.message}</p>
              <div className="flex items-center justify-end gap-2">
                {!n.read && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => markNotificationRead(n.id)}
                  >
                    Mark read
                  </Button>
                )}
                <Link href={n.href} onClick={() => markNotificationRead(n.id)}>
                  <Button size="sm" variant="outline">
                    Open
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
