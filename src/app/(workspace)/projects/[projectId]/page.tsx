'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Pencil, Plus } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Input, Select, Textarea } from '@/components/ui/input';
import { EmptyState } from '@/components/ui/empty-state';
import { UserAvatar } from '@/components/ui/user-avatar';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { calcInvoiceAmounts, calcProjectProgress } from '@/lib/selectors';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';
import type { MilestoneStatus, Priority, ProjectStatus } from '@/types/os';

const TABS = ['Overview', 'Tasks', 'Milestones', 'Team', 'Files', 'Finance', 'Activity'] as const;

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = use(params);
  const { toast } = useToast();
  const {
    projects,
    clients,
    tasks,
    milestones,
    team,
    documents,
    invoices,
    payments,
    expenses,
    activityLog,
    activeRole,
    settings,
    changeProjectStatus,
    updateProject,
    addMilestone,
    updateMilestoneStatus,
  } = useOSStore();

  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview');
  const [msOpen, setMsOpen] = useState(false);
  const [msTitle, setMsTitle] = useState('');
  const [msDue, setMsDue] = useState('2026-12-22');
  const [msDesc, setMsDesc] = useState('');
  const [handoverDraft, setHandoverDraft] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPriority, setEditPriority] = useState<Priority>('Medium');
  const [editStart, setEditStart] = useState('');
  const [editDeadline, setEditDeadline] = useState('');
  const [editBudget, setEditBudget] = useState('0');
  const [editManagerId, setEditManagerId] = useState('');

  const project = projects.find((p) => p.id === projectId);
  if (!project) {
    return (
      <EmptyState
        title="Project not found"
        description="The requested project record does not exist."
        action={
          <Link href="/projects">
            <Button variant="outline">Back to Projects</Button>
          </Link>
        }
      />
    );
  }

  const canManage = hasCapability(activeRole, 'projects.manage');
  const canSeeFinance = hasCapability(activeRole, 'finance.view') || canManage;

  const client = clients.find((c) => c.id === project.clientId);
  const manager = team.find((m) => m.id === project.managerId);
  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  const projectMilestones = milestones.filter((m) => m.projectId === project.id);
  const projectMembers = team.filter((m) => project.memberIds.includes(m.id));
  const projectDocs = documents.filter((d) => d.entityType === 'Project' && d.entityId === project.id);
  const projectInvoices = invoices.filter((i) => i.projectId === project.id && i.status !== 'Void');
  const projectExpenses = expenses.filter((e) => e.projectId === project.id && e.status === 'Confirmed');
  const projectLogs = activityLog.filter((a) => a.entityType === 'Project' && a.entityId === project.id);

  const { percentage, basis } = calcProjectProgress(project, tasks, milestones);

  const invoicedAmount = projectInvoices
    .filter((i) => i.status !== 'Draft')
    .reduce((sum, i) => sum + calcInvoiceAmounts(i, payments).total, 0);
  const receivedAmount = projectInvoices.reduce(
    (sum, i) => sum + calcInvoiceAmounts(i, payments).amountPaid,
    0
  );
  const outstandingAmount = projectInvoices
    .filter((i) => i.status !== 'Draft')
    .reduce((sum, i) => sum + calcInvoiceAmounts(i, payments).balanceDue, 0);
  const totalProjectExpenses = projectExpenses.reduce((sum, e) => sum + e.amount, 0);

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msTitle.trim()) return;
    addMilestone({
      projectId: project.id,
      title: msTitle.trim(),
      description: msDesc.trim(),
      dueDate: msDue,
      ownerId: project.managerId,
      status: 'Pending',
    });
    setMsTitle('');
    setMsDesc('');
    setMsOpen(false);
    toast({ title: 'Milestone added' });
  };

  const openEditProject = () => {
    setEditName(project.name);
    setEditDesc(project.description);
    setEditPriority(project.priority);
    setEditStart(project.startDate.slice(0, 10));
    setEditDeadline(project.targetDeadline.slice(0, 10));
    setEditBudget(String(project.budget ?? 0));
    setEditManagerId(project.managerId);
    setEditOpen(true);
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    updateProject(project.id, {
      name: editName.trim(),
      description: editDesc.trim(),
      priority: editPriority,
      startDate: editStart || project.startDate,
      targetDeadline: editDeadline || project.targetDeadline,
      budget: Math.max(0, Number(editBudget) || 0),
      managerId: editManagerId || project.managerId,
    });
    setEditOpen(false);
    toast({ title: 'Project updated' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={project.name}
        description={`${project.reference} · ${client?.name ?? 'Client'} · ${project.projectType}`}
        actions={
          <>
            <Link href="/projects">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-3.5 w-3.5" />
                Projects
              </Button>
            </Link>
            {client && (
              <Link href={`/clients/${client.id}`}>
                <Button variant="outline" size="sm">
                  Open Client
                </Button>
              </Link>
            )}
            {canManage && (
              <>
                <Button variant="outline" size="sm" onClick={openEditProject}>
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Select
                  aria-label="Project status"
                  value={project.status}
                  onChange={(e) => {
                    changeProjectStatus(project.id, e.target.value as ProjectStatus);
                    toast({ title: `Status updated to ${e.target.value}` });
                  }}
                  className="w-40"
                >
                  <option value="Planning">Planning</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Review">Review</option>
                  <option value="Completed">Completed</option>
                  <option value="Delivered">Delivered</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Cancelled">Cancelled</option>
                </Select>
              </>
            )}
          </>
        }
      />

      {/* Progress Strip */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <StatusBadge label={project.status} />
            <StatusBadge label={project.priority} />
            <span className="text-xs text-[#777783]">
              Target Deadline: <strong className="text-[#20202A]">{formatDate(project.targetDeadline)}</strong>
            </span>
          </div>
          <div className="flex w-full items-center gap-3 sm:w-72">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F7F7F9]">
              <div className="h-full rounded-full bg-[#F20B87]" style={{ width: `${percentage}%` }} />
            </div>
            <span className="text-xs font-semibold tabular-nums text-[#20202A]">
              {percentage}% ({basis})
            </span>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-[#EEEEF1]">
        {TABS.map((t) => {
          if (t === 'Finance' && !canSeeFinance) return null;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`border-b-2 px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                tab === t
                  ? 'border-[#F20B87] text-[#20202A]'
                  : 'border-transparent text-[#777783] hover:text-[#20202A]'
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>

      {tab === 'Overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2">
            <h3 className="text-sm font-semibold text-[#20202A]">Scope & Details</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#777783]">{project.description}</p>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[#EEEEF1] pt-4 text-sm">
              <div>
                <dt className="text-xs text-[#777783]">Project Manager</dt>
                <dd className="mt-0.5 font-medium">{manager?.name ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#777783]">Start Date</dt>
                <dd className="mt-0.5 font-medium">{formatDate(project.startDate)}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#777783]">Target Deadline</dt>
                <dd className="mt-0.5 font-medium">{formatDate(project.targetDeadline)}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#777783]">Delivery Date</dt>
                <dd className="mt-0.5 font-medium">
                  {project.deliveryDate ? formatDate(project.deliveryDate) : 'Pending delivery'}
                </dd>
              </div>
            </dl>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-semibold text-[#20202A]">Delivery & Handover Notes</h3>
            <Textarea
              rows={4}
              className="mt-3"
              disabled={!canManage}
              placeholder="Record handover notes or deliverable links..."
              value={handoverDraft ?? project.handoverNotes ?? ''}
              onChange={(e) => setHandoverDraft(e.target.value)}
            />
            {canManage && handoverDraft !== null && (
              <div className="mt-3 flex justify-end">
                <Button
                  size="sm"
                  onClick={() => {
                    updateProject(project.id, { handoverNotes: handoverDraft });
                    setHandoverDraft(null);
                    toast({ title: 'Handover notes saved' });
                  }}
                >
                  Save Handover
                </Button>
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === 'Tasks' && (
        <Card>
          <CardHeader
            title={`Project Tasks (${projectTasks.length})`}
            action={
              <Link href="/tasks" className="text-xs font-medium text-[#BD078F] hover:underline">
                Open Task Board
              </Link>
            }
          />
          {projectTasks.length === 0 ? (
            <div className="p-5 text-xs text-[#777783]">No tasks linked to this project yet.</div>
          ) : (
            <div className="divide-y divide-[#EEEEF1]">
              {projectTasks.map((t) => {
                const assignee = team.find((m) => m.id === t.assigneeId);
                return (
                  <div key={t.id} className="flex items-center justify-between px-5 py-3">
                    <div>
                      <div className="text-sm font-medium text-[#20202A]">{t.title}</div>
                      <div className="text-xs text-[#777783]">
                        {assignee?.name} · Due {formatDate(t.dueDate)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge label={t.priority} />
                      <StatusBadge label={t.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {tab === 'Milestones' && (
        <Card>
          <CardHeader
            title="Milestones"
            action={
              canManage && (
                <Button size="sm" variant="outline" onClick={() => setMsOpen(true)}>
                  <Plus className="h-3.5 w-3.5" />
                  Add Milestone
                </Button>
              )
            }
          />
          {projectMilestones.length === 0 ? (
            <div className="p-5 text-xs text-[#777783]">No milestones defined yet.</div>
          ) : (
            <div className="divide-y divide-[#EEEEF1]">
              {projectMilestones.map((m) => (
                <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <div>
                    <div className="text-sm font-medium text-[#20202A]">{m.title}</div>
                    <div className="text-xs text-[#777783]">
                      {m.description} · Due {formatDate(m.dueDate)}
                    </div>
                  </div>
                  {canManage ? (
                    <Select
                      value={m.status}
                      onChange={(e) => {
                        updateMilestoneStatus(m.id, e.target.value as MilestoneStatus);
                        toast({ title: 'Milestone status updated' });
                      }}
                      className="w-36"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </Select>
                  ) : (
                    <StatusBadge label={m.status} />
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {tab === 'Team' && (
        <Card>
          <CardHeader title={`Assigned Team (${projectMembers.length})`} />
          <div className="divide-y divide-[#EEEEF1]">
            {projectMembers.map((m) => (
              <Link
                key={m.id}
                href={`/team/${m.id}`}
                className="flex items-center justify-between px-5 py-3 hover:bg-[#F7F7F9]/60"
              >
                <div className="flex items-center gap-3">
                  <UserAvatar
                    name={m.name}
                    avatarInitials={m.avatarInitials}
                    avatarUrl={m.avatarUrl}
                    size="sm"
                  />
                  <div>
                    <div className="text-sm font-medium text-[#20202A]">{m.name}</div>
                    <div className="text-xs text-[#777783]">{m.jobTitle}</div>
                  </div>
                </div>
                <StatusBadge label={m.department} />
              </Link>
            ))}
          </div>
        </Card>
      )}

      {tab === 'Files' && (
        <Card>
          <CardHeader title="Project Files" />
          {projectDocs.length === 0 ? (
            <div className="p-5 text-xs text-[#777783]">No files attached to this project.</div>
          ) : (
            <div className="divide-y divide-[#EEEEF1]">
              {projectDocs.map((d) => (
                <div key={d.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <div className="text-sm font-medium text-[#20202A]">{d.fileName}</div>
                    <div className="text-xs text-[#777783]">
                      {d.fileType} · {d.sizeLabel}
                    </div>
                  </div>
                  <StatusBadge label={d.visibility} />
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {tab === 'Finance' && canSeeFinance && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Card className="p-4">
            <div className="text-xs text-[#777783]">Agreed Budget</div>
            <div className="mt-1 text-lg font-semibold tabular-nums">
              {formatCurrency(project.budget, settings.defaultCurrency)}
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-[#777783]">Invoiced Amount</div>
            <div className="mt-1 text-lg font-semibold tabular-nums">
              {formatCurrency(invoicedAmount, settings.defaultCurrency)}
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-[#777783]">Cash Received</div>
            <div className="mt-1 text-lg font-semibold tabular-nums text-emerald-700">
              {formatCurrency(receivedAmount, settings.defaultCurrency)}
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-[#777783]">Outstanding</div>
            <div className="mt-1 text-lg font-semibold tabular-nums text-amber-700">
              {formatCurrency(outstandingAmount, settings.defaultCurrency)}
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-[#777783]">Linked Expenses</div>
            <div className="mt-1 text-lg font-semibold tabular-nums">
              {formatCurrency(totalProjectExpenses, settings.defaultCurrency)}
            </div>
          </Card>
        </div>
      )}

      {tab === 'Activity' && (
        <Card>
          <CardHeader title="Project Activity" />
          {projectLogs.length === 0 ? (
            <div className="p-5 text-xs text-[#777783]">No activity logged for this project yet.</div>
          ) : (
            <div className="divide-y divide-[#EEEEF1]">
              {projectLogs.map((a) => (
                <div key={a.id} className="px-5 py-3 text-xs">
                  <div className="font-medium text-[#20202A]">{a.summary}</div>
                  <div className="mt-0.5 text-[#777783]">{a.action}</div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      <Dialog open={msOpen} onClose={() => setMsOpen(false)} title="Add Project Milestone">
        <form onSubmit={handleAddMilestone} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#20202A]">Title *</label>
            <Input required value={msTitle} onChange={(e) => setMsTitle(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#20202A]">Due Date *</label>
            <Input type="date" required value={msDue} onChange={(e) => setMsDue(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#20202A]">Description</label>
            <Textarea rows={2} value={msDesc} onChange={(e) => setMsDesc(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setMsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Milestone</Button>
          </div>
        </form>
      </Dialog>

      <BottomSheet open={editOpen} onClose={() => setEditOpen(false)} title="Edit Project">
        <form onSubmit={handleSaveProject} className="space-y-3.5">
          <Input required className="h-11" value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Project Name *" />
          <Textarea rows={3} value={editDesc} onChange={(e) => setEditDesc(e.target.value)} placeholder="Description" />
          <div className="grid grid-cols-2 gap-2.5">
            <Select value={editPriority} onChange={(e) => setEditPriority(e.target.value as Priority)} className="h-11">
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </Select>
            <Input type="number" inputMode="numeric" min={0} className="h-11" value={editBudget} onChange={(e) => setEditBudget(e.target.value)} placeholder="Budget (PKR)" />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <Input type="date" className="h-11" value={editStart} onChange={(e) => setEditStart(e.target.value)} />
            <Input type="date" className="h-11" value={editDeadline} onChange={(e) => setEditDeadline(e.target.value)} />
          </div>
          <Select value={editManagerId} onChange={(e) => setEditManagerId(e.target.value)} className="h-11">
            {team.map((m) => (
              <option key={m.id} value={m.id}>
                Manager: {m.name}
              </option>
            ))}
          </Select>
          <Button type="submit" className="h-11 w-full justify-center">Save Changes</Button>
        </form>
      </BottomSheet>
    </div>
  );
}
