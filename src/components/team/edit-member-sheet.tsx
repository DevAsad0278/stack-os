'use client';

import React, { useEffect, useState } from 'react';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';
import type { Department, EmploymentStatus, Role, TeamMember } from '@/types/os';

interface EditMemberSheetProps {
  member: TeamMember | null;
  onClose: () => void;
}

export function EditMemberSheet({ member, onClose }: EditMemberSheetProps) {
  const { updateTeamMember } = useOSStore();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [department, setDepartment] = useState<Department>('Development');
  const [role, setRole] = useState<Role>('Team Member');
  const [employmentStatus, setEmploymentStatus] = useState<EmploymentStatus>('Active');
  const [monthlySalaryPkr, setMonthlySalaryPkr] = useState('0');
  const [leaveBalanceDays, setLeaveBalanceDays] = useState('14');
  const [attendanceRate, setAttendanceRate] = useState('100');
  const [joinDate, setJoinDate] = useState('');

  useEffect(() => {
    if (!member) return;
    setName(member.name);
    setEmail(member.email);
    setPhone(member.phone ?? '');
    setJobTitle(member.jobTitle);
    setDepartment(member.department);
    setRole(member.role);
    setEmploymentStatus(member.employmentStatus);
    setMonthlySalaryPkr(String(member.monthlySalaryPkr ?? 0));
    setLeaveBalanceDays(String(member.leaveBalanceDays ?? 14));
    setAttendanceRate(String(member.attendanceRate ?? 100));
    setJoinDate(member.joinDate ? member.joinDate.slice(0, 10) : '');
  }, [member]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!member || !name.trim() || !email.trim()) return;

    const initials = name
      .trim()
      .split(/\s+/)
      .map((s) => s[0]?.toUpperCase() ?? '')
      .join('')
      .slice(0, 2);

    updateTeamMember(member.id, {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      jobTitle: jobTitle.trim() || 'Team Member',
      department,
      role,
      employmentStatus,
      avatarInitials: initials || 'SF',
      monthlySalaryPkr: Math.max(0, Number(monthlySalaryPkr) || 0),
      leaveBalanceDays: Math.max(0, Math.round(Number(leaveBalanceDays) || 0)),
      attendanceRate: Math.min(100, Math.max(0, Number(attendanceRate) || 0)),
      ...(joinDate ? { joinDate } : {}),
    });

    toast({ title: 'Team member updated' });
    onClose();
  };

  return (
    <BottomSheet open={!!member} onClose={onClose} title="Edit Team Member">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <Input
          required
          className="h-11"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full Name *"
        />
        <Input
          type="email"
          inputMode="email"
          required
          className="h-11"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Work Email *"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <Input
            className="h-11"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone"
          />
          <Input
            required
            className="h-11"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            placeholder="Job Title *"
          />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <Select
            value={department}
            onChange={(e) => setDepartment(e.target.value as Department)}
            className="h-11"
          >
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
          <Select
            value={employmentStatus}
            onChange={(e) => setEmploymentStatus(e.target.value as EmploymentStatus)}
            className="h-11"
          >
            <option value="Active">Active</option>
            <option value="Internship">Internship</option>
            <option value="On Leave">On Leave</option>
            <option value="Inactive">Inactive</option>
          </Select>
          <Input
            type="date"
            className="h-11"
            value={joinDate}
            onChange={(e) => setJoinDate(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            className="h-11"
            value={monthlySalaryPkr}
            onChange={(e) => setMonthlySalaryPkr(e.target.value)}
            placeholder="Salary (PKR)"
          />
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            className="h-11"
            value={leaveBalanceDays}
            onChange={(e) => setLeaveBalanceDays(e.target.value)}
            placeholder="Leave Days"
          />
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            max={100}
            className="h-11"
            value={attendanceRate}
            onChange={(e) => setAttendanceRate(e.target.value)}
            placeholder="Attendance %"
          />
        </div>
        <Button type="submit" className="h-11 w-full justify-center">
          Save Changes
        </Button>
      </form>
    </BottomSheet>
  );
}
