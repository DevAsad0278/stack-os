'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Lock, Pencil } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { UserAvatar } from '@/components/ui/user-avatar';
import { EditMemberSheet } from '@/components/team/edit-member-sheet';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { useOSStore } from '@/lib/store/os-store';

export default function TeamMemberProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = use(params);
  const { team, projects, tasks, leaveRequests, activeRole, currentUser, settings } = useOSStore();
  const [editOpen, setEditOpen] = useState(false);

  const member = team.find((m) => m.id === userId);
  if (!member) {
    return (
      <EmptyState
        title="Team member not found"
        description="The requested profile does not exist."
        action={
          <Link href="/team">
            <Button variant="outline">Back to Team</Button>
          </Link>
        }
      />
    );
  }

  const canManageHR = hasCapability(activeRole, 'team.manageHR');
  const canViewSalaries = hasCapability(activeRole, 'team.viewSalaries');
  const canViewPersonalContact = canManageHR || member.id === currentUser.id;

  const assignedProjects = projects.filter(
    (p) => p.managerId === member.id || p.memberIds.includes(member.id)
  );
  const assignedTasks = tasks.filter((t) => t.assigneeId === member.id);
  const memberLeaves = leaveRequests.filter((l) => l.userId === member.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title={member.name}
        description={`${member.jobTitle} · ${member.department} · Joined ${formatDate(member.joinDate)}`}
        actions={
          <div className="flex items-center gap-2">
            {canManageHR && (
              <Button size="sm" onClick={() => setEditOpen(true)}>
                <Pencil className="h-3.5 w-3.5" />
                Edit Record
              </Button>
            )}
            <Link href="/team">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-3.5 w-3.5" />
                Team Directory
              </Button>
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <UserAvatar
              name={member.name}
              avatarInitials={member.avatarInitials}
              avatarUrl={member.avatarUrl}
              size="lg"
            />
            <div>
              <div className="text-base font-semibold text-[#20202A]">{member.name}</div>
              <div className="text-xs text-[#777783]">{member.email}</div>
            </div>
          </div>

          <dl className="mt-5 space-y-3 border-t border-[#EEEEF1] pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#777783]">Status</dt>
              <dd>
                <StatusBadge label={member.employmentStatus} />
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#777783]">System Role</dt>
              <dd className="font-medium">{member.role}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#777783]">Attendance</dt>
              <dd className="font-medium tabular-nums">{member.attendanceRate}%</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#777783]">Leave Balance</dt>
              <dd className="font-medium tabular-nums">{member.leaveBalanceDays} days</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#777783]">Personal Phone</dt>
              <dd className="font-medium">
                {canViewPersonalContact ? member.phone ?? '—' : 'Restricted'}
              </dd>
            </div>
          </dl>

          <div className="mt-5 border-t border-[#EEEEF1] pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#777783]">Monthly Salary (Sample)</span>
              {!canViewSalaries && <Lock className="h-3.5 w-3.5 text-[#777783]" />}
            </div>
            <div className="mt-1 text-base font-semibold tabular-nums text-[#20202A]">
              {canViewSalaries
                ? formatCurrency(member.monthlySalaryPkr, settings.defaultCurrency)
                : 'Restricted to CEO & Finance'}
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title={`Assigned Projects (${assignedProjects.length})`} />
          <div className="divide-y divide-[#EEEEF1]">
            {assignedProjects.map((p) => (
              <Link
                key={p.id}
                href={`/projects/${p.id}`}
                className="flex items-center justify-between px-5 py-3 hover:bg-[#F7F7F9]/60"
              >
                <div>
                  <div className="text-sm font-medium text-[#20202A]">{p.name}</div>
                  <div className="text-xs text-[#777783]">
                    {p.reference} · Deadline {formatDate(p.targetDeadline)}
                  </div>
                </div>
                <StatusBadge label={p.status} />
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title={`Assigned Tasks (${assignedTasks.length})`} />
          <div className="divide-y divide-[#EEEEF1]">
            {assignedTasks.map((t) => (
              <div key={t.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <div className="text-sm font-medium text-[#20202A]">{t.title}</div>
                  <div className="text-xs text-[#777783]">Due {formatDate(t.dueDate)}</div>
                </div>
                <StatusBadge label={t.status} />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Leave History" />
          {memberLeaves.length === 0 ? (
            <div className="p-5 text-xs text-[#777783]">No leave records for this member.</div>
          ) : (
            <div className="divide-y divide-[#EEEEF1]">
              {memberLeaves.map((l) => (
                <div key={l.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <div className="text-sm font-medium text-[#20202A]">{l.type} Leave</div>
                    <div className="text-xs text-[#777783]">
                      {formatDate(l.startDate)} – {formatDate(l.endDate)}
                    </div>
                  </div>
                  <StatusBadge label={l.status} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <EditMemberSheet member={editOpen ? member : null} onClose={() => setEditOpen(false)} />
    </div>
  );
}
