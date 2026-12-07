'use client';

import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/badge';
import { FilterChips } from '@/components/ui/filter-chips';
import { ListCard } from '@/components/ui/list-card';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { UserAvatar } from '@/components/ui/user-avatar';
import { EditMemberSheet } from '@/components/team/edit-member-sheet';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';
import type { Department, EmploymentStatus, Role, TeamMember } from '@/types/os';

export default function TeamPage() {
  const { toast } = useToast();
  const {
    currentUser,
    activeRole,
    team,
    leaveRequests,
    settings,
    addTeamMember,
    updateLeaveStatus,
    addLeaveRequest,
  } = useOSStore();

  const [tab, setTab] = useState<'directory' | 'leave'>('directory');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [department, setDepartment] = useState<Department>('Development');
  const [role, setRole] = useState<Role>('Team Member');
  const [employmentStatus, setEmploymentStatus] = useState<EmploymentStatus>('Active');
  const [salary, setSalary] = useState('150000');

  const [leaveOpen, setLeaveOpen] = useState(false);
  const [leaveType, setLeaveType] = useState<'Annual' | 'Sick' | 'Casual'>('Casual');
  const [leaveStart, setLeaveStart] = useState('2026-12-16');
  const [leaveEnd, setLeaveEnd] = useState('2026-12-17');
  const [leaveReason, setLeaveReason] = useState('');

  const canManageHR = hasCapability(activeRole, 'team.manageHR');
  const canViewSalaries = hasCapability(activeRole, 'team.viewSalaries');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return team.filter((m) => {
      if (deptFilter !== 'ALL' && m.department !== deptFilter) return false;
      if (statusFilter !== 'ALL' && m.employmentStatus !== statusFilter) return false;
      if (!q) return true;
      return m.name.toLowerCase().includes(q) || m.jobTitle.toLowerCase().includes(q);
    });
  }, [team, search, deptFilter, statusFilter]);

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const initials = name
      .trim()
      .split(/\s+/)
      .map((s) => s[0]?.toUpperCase() ?? '')
      .join('')
      .slice(0, 2);
    addTeamMember({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      jobTitle: jobTitle.trim() || 'Team Member',
      department,
      role,
      joinDate: '2026-12-05',
      employmentStatus,
      avatarInitials: initials || 'SF',
      monthlySalaryPkr: Number(salary) || 150000,
      leaveBalanceDays: 14,
      attendanceRate: 100,
    });
    setName('');
    setEmail('');
    setPhone('');
    setJobTitle('');
    setEmploymentStatus('Active');
    setAddOpen(false);
    toast({ title: 'Team member added' });
  };

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveReason.trim()) return;
    addLeaveRequest({
      userId: currentUser.id,
      type: leaveType,
      startDate: leaveStart,
      endDate: leaveEnd,
      reason: leaveReason.trim(),
    });
    setLeaveReason('');
    setLeaveOpen(false);
    toast({ title: 'Leave request submitted' });
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Team & HR"
        description={`${team.length} members`}
        actions={
          <>
            <Button variant="outline" size="sm" className="h-10" onClick={() => setLeaveOpen(true)}>
              Leave
            </Button>
            {canManageHR && (
              <Button size="sm" className="h-10" onClick={() => setAddOpen(true)}>
                <Plus className="h-4 w-4" />
                Add
              </Button>
            )}
          </>
        }
      />

      {!canViewSalaries && (
        <div className="flex items-center gap-2 rounded-xl border border-[#EEEEF1] bg-[#F7F7F9]/70 px-3.5 py-2.5 text-xs text-[#777783]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#70005F]" />
          <span>Salary details are restricted for {activeRole}.</span>
        </div>
      )}

      <FilterChips
        value={tab}
        onChange={setTab}
        options={[
          { label: 'Directory', value: 'directory', count: team.length },
          {
            label: 'Leave Requests',
            value: 'leave',
            count: leaveRequests.filter((l) => l.status === 'Pending').length,
          },
        ]}
      />

      {tab === 'directory' ? (
        <>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or job title..."
              className="h-11 bg-[#F7F7F9]/70 pl-9"
            />
          </div>

          <FilterChips
            value={deptFilter}
            onChange={setDeptFilter}
            options={[
              { label: 'All', value: 'ALL' },
              { label: 'Development', value: 'Development' },
              { label: 'Design', value: 'Design' },
              { label: 'Management', value: 'Management' },
              { label: 'Finance', value: 'Finance' },
              { label: 'Marketing', value: 'Marketing' },
            ]}
          />

          <FilterChips
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: 'All Statuses', value: 'ALL' },
              { label: 'Active', value: 'Active' },
              { label: 'Internship', value: 'Internship' },
              { label: 'On Leave', value: 'On Leave' },
              { label: 'Inactive', value: 'Inactive' },
            ]}
          />

          <div className="space-y-2.5">
            {filtered.map((m) => (
              <ListCard key={m.id} href={`/team/${m.id}`} showChevron>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar
                      name={m.name}
                      avatarInitials={m.avatarInitials}
                      avatarUrl={m.avatarUrl}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[#20202A]">{m.name}</div>
                      <div className="truncate text-xs text-[#777783]">{m.jobTitle}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge label={m.employmentStatus} />
                    {canManageHR && (
                      <button
                        type="button"
                        aria-label={`Edit ${m.name}`}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setEditingMember(m);
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#EEEEF1] bg-[#F7F7F9] text-[#20202A] hover:border-[#BD078F]/40 hover:text-[#70005F]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[#777783]">
                  <span>{m.department}</span>
                  {canViewSalaries && (
                    <span className="font-medium tabular-nums text-[#20202A]">
                      {formatCurrency(m.monthlySalaryPkr, settings.defaultCurrency)}
                    </span>
                  )}
                </div>
              </ListCard>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-2.5">
          {leaveRequests.map((lv) => {
            const user = team.find((m) => m.id === lv.userId);
            return (
              <Card key={lv.id} className="p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#20202A]">
                    {user?.name} · {lv.type}
                  </span>
                  <StatusBadge label={lv.status} />
                </div>
                <div className="text-xs text-[#777783]">
                  {formatDate(lv.startDate)} – {formatDate(lv.endDate)} · {lv.reason}
                </div>
                {canManageHR && lv.status === 'Pending' && (
                  <div className="flex gap-2 pt-1">
                    <Button
                      size="sm"
                      className="h-9 flex-1 justify-center"
                      onClick={() => {
                        updateLeaveStatus(lv.id, 'Approved');
                        toast({ title: 'Leave approved' });
                      }}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-9 flex-1 justify-center"
                      onClick={() => {
                        updateLeaveStatus(lv.id, 'Rejected');
                        toast({ title: 'Leave rejected', variant: 'info' });
                      }}
                    >
                      Reject
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <BottomSheet open={addOpen} onClose={() => setAddOpen(false)} title="Add Team Member">
        <form onSubmit={handleAddMember} className="space-y-3.5">
          <Input required className="h-11" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name *" />
          <Input type="email" inputMode="email" required className="h-11" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Work Email *" />
          <div className="grid grid-cols-2 gap-2.5">
            <Input className="h-11" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" />
            <Input required className="h-11" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Job Title *" />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <Select value={department} onChange={(e) => setDepartment(e.target.value as Department)} className="h-11">
              <option value="Development">Development</option>
              <option value="Design">Design</option>
              <option value="Marketing">Marketing</option>
              <option value="Management">Management</option>
              <option value="Finance">Finance</option>
            </Select>
            <Select value={role} onChange={(e) => setRole(e.target.value as Role)} className="h-11">
              <option value="Team Member">Team Member</option>
              <option value="Project Manager">Project Manager</option>
              <option value="Finance Manager">Finance Manager</option>
              <option value="CEO">CEO</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <Select value={employmentStatus} onChange={(e) => setEmploymentStatus(e.target.value as EmploymentStatus)} className="h-11">
              <option value="Active">Active</option>
              <option value="Internship">Internship</option>
              <option value="On Leave">On Leave</option>
              <option value="Inactive">Inactive</option>
            </Select>
            <Input type="number" inputMode="numeric" className="h-11" value={salary} onChange={(e) => setSalary(e.target.value)} placeholder="Monthly Salary (PKR)" />
          </div>
          <Button type="submit" className="h-11 w-full justify-center">Add Member</Button>
        </form>
      </BottomSheet>

      <EditMemberSheet member={editingMember} onClose={() => setEditingMember(null)} />

      <BottomSheet open={leaveOpen} onClose={() => setLeaveOpen(false)} title="Request Leave">
        <form onSubmit={handleLeaveSubmit} className="space-y-3.5">
          <Select value={leaveType} onChange={(e) => setLeaveType(e.target.value as 'Annual' | 'Sick' | 'Casual')} className="h-11">
            <option value="Casual">Casual Leave</option>
            <option value="Annual">Annual Leave</option>
            <option value="Sick">Sick Leave</option>
          </Select>
          <div className="grid grid-cols-2 gap-2.5">
            <Input type="date" className="h-11" value={leaveStart} onChange={(e) => setLeaveStart(e.target.value)} />
            <Input type="date" className="h-11" value={leaveEnd} onChange={(e) => setLeaveEnd(e.target.value)} />
          </div>
          <Input required className="h-11" value={leaveReason} onChange={(e) => setLeaveReason(e.target.value)} placeholder="Reason *" />
          <Button type="submit" className="h-11 w-full justify-center">Submit Request</Button>
        </form>
      </BottomSheet>
    </div>
  );
}
