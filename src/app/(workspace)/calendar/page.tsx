'use client';

import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/badge';
import { FilterChips } from '@/components/ui/filter-chips';
import { ListCard } from '@/components/ui/list-card';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Input, Textarea } from '@/components/ui/input';
import { formatDate } from '@/lib/formatters';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';

export default function CalendarPage() {
  const { toast } = useToast();
  const { milestones, tasks, meetings, leaveRequests, team, addMeeting } = useOSStore();

  const [typeFilter, setTypeFilter] = useState('ALL');
  const [meetingOpen, setMeetingOpen] = useState(false);
  const [mTitle, setMTitle] = useState('');
  const [mDate, setMDate] = useState('2026-12-11');
  const [mTime, setMTime] = useState('11:00');
  const [mNotes, setMNotes] = useState('');

  const events = useMemo(() => {
    const items: {
      id: string;
      date: string;
      title: string;
      type: 'Milestone' | 'Task Due' | 'Meeting' | 'Leave';
      href?: string;
    }[] = [
      ...milestones.map((m) => ({
        id: `ms-${m.id}`,
        date: m.dueDate,
        title: m.title,
        type: 'Milestone' as const,
        href: `/projects/${m.projectId}`,
      })),
      ...tasks
        .filter((t) => t.status !== 'Done')
        .map((t) => ({
          id: `tsk-${t.id}`,
          date: t.dueDate,
          title: t.title,
          type: 'Task Due' as const,
          href: '/tasks',
        })),
      ...meetings.map((mt) => ({
        id: `mtg-${mt.id}`,
        date: mt.date,
        title: `${mt.time} — ${mt.title}`,
        type: 'Meeting' as const,
      })),
      ...leaveRequests
        .filter((l) => l.status === 'Approved')
        .map((l) => ({
          id: `lv-${l.id}`,
          date: l.startDate,
          title: `${team.find((u) => u.id === l.userId)?.name ?? 'Team'} (${l.type} Leave)`,
          type: 'Leave' as const,
          href: '/team',
        })),
    ];

    return items
      .filter((item) => typeFilter === 'ALL' || item.type === typeFilter)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [milestones, tasks, meetings, leaveRequests, team, typeFilter]);

  const handleAddMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mTitle.trim()) return;
    addMeeting({
      title: mTitle.trim(),
      date: mDate,
      time: mTime,
      attendeeIds: [],
      notes: mNotes.trim() || undefined,
    });
    setMTitle('');
    setMNotes('');
    setMeetingOpen(false);
    toast({ title: 'Meeting added' });
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Schedule Agenda"
        description="December 2026 · Milestones, tasks, meetings & leave"
        actions={
          <Button size="sm" className="h-10" onClick={() => setMeetingOpen(true)}>
            <Plus className="h-4 w-4" />
            Meeting
          </Button>
        }
      />

      <FilterChips
        value={typeFilter}
        onChange={setTypeFilter}
        options={[
          { label: 'All', value: 'ALL', count: events.length },
          { label: 'Milestones', value: 'Milestone' },
          { label: 'Tasks', value: 'Task Due' },
          { label: 'Meetings', value: 'Meeting' },
          { label: 'Leave', value: 'Leave' },
        ]}
      />

      <div className="space-y-2.5">
        {events.map((ev) => (
          <ListCard key={ev.id} href={ev.href} showChevron={Boolean(ev.href)}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#70005F]">{formatDate(ev.date)}</span>
              <StatusBadge label={ev.type} />
            </div>
            <div className="mt-1 text-sm font-medium text-[#20202A]">{ev.title}</div>
          </ListCard>
        ))}
      </div>

      <BottomSheet open={meetingOpen} onClose={() => setMeetingOpen(false)} title="Add Meeting">
        <form onSubmit={handleAddMeeting} className="space-y-3.5">
          <Input required className="h-11" value={mTitle} onChange={(e) => setMTitle(e.target.value)} placeholder="Meeting title *" />
          <div className="grid grid-cols-2 gap-2.5">
            <Input type="date" required className="h-11" value={mDate} onChange={(e) => setMDate(e.target.value)} />
            <Input type="time" required className="h-11" value={mTime} onChange={(e) => setMTime(e.target.value)} />
          </div>
          <Textarea rows={2} value={mNotes} onChange={(e) => setMNotes(e.target.value)} placeholder="Notes" />
          <Button type="submit" className="h-11 w-full justify-center">Save Meeting</Button>
        </form>
      </BottomSheet>
    </div>
  );
}
