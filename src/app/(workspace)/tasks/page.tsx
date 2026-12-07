'use client';

import React, { useMemo, useState } from 'react';
import { AlertCircle, Pencil, Plus, Search } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Input, Select, Textarea } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/badge';
import { FilterChips } from '@/components/ui/filter-chips';
import { ListCard } from '@/components/ui/list-card';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDate, isOverdueDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';
import type { Priority, TaskStatus } from '@/types/os';

const TASK_STATUSES: TaskStatus[] = ['To Do', 'In Progress', 'In Review', 'Blocked', 'Done'];

export default function TasksPage() {
  const { toast } = useToast();
  const {
    currentUser,
    activeRole,
    tasks,
    projects,
    team,
    addTask,
    updateTask,
    changeTaskStatus,
    toggleSubtask,
    addSubtask,
    addTaskComment,
  } = useOSStore();

  const canViewAll = hasCapability(activeRole, 'tasks.viewAll');
  const canCreateAssign = hasCapability(activeRole, 'tasks.createAssign');

  const [scope, setScope] = useState<'my' | 'all' | 'overdue' | 'done'>('my');
  const [search, setSearch] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPriority, setEditPriority] = useState<Priority>('Medium');
  const [editDueDate, setEditDueDate] = useState('');
  const [editAssigneeId, setEditAssigneeId] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [newComment, setNewComment] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assigneeId, setAssigneeId] = useState(currentUser.id);
  const [priority, setPriority] = useState<Priority>('Medium');
  const [dueDate, setDueDate] = useState('2026-12-12');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (!canViewAll && t.assigneeId !== currentUser.id) return false;
      if (scope === 'my' && (t.assigneeId !== currentUser.id || t.status === 'Done')) return false;
      if (scope === 'overdue' && !(t.status !== 'Done' && isOverdueDate(t.dueDate))) return false;
      if (scope === 'done' && t.status !== 'Done') return false;
      if (!q) return true;
      return t.title.toLowerCase().includes(q);
    });
  }, [tasks, canViewAll, currentUser.id, scope, search]);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const proj = projects.find((p) => p.id === projectId);
    addTask({
      title: title.trim(),
      description: description.trim(),
      projectId: projectId || undefined,
      clientId: proj?.clientId,
      assigneeId: canCreateAssign ? assigneeId : currentUser.id,
      creatorId: currentUser.id,
      priority,
      status: 'To Do',
      startDate: '2026-12-05',
      dueDate,
    });
    setTitle('');
    setDescription('');
    setCreateOpen(false);
    toast({ title: 'Task created' });
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Tasks"
        description={`${filtered.length} tasks`}
        actions={
          <Button size="sm" className="h-10" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            New
          </Button>
        }
      />

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tasks..."
          className="h-11 bg-[#F7F7F9]/70 pl-9"
        />
      </div>

      <FilterChips
        value={scope}
        onChange={setScope}
        options={[
          { label: 'My Tasks', value: 'my' },
          ...(canViewAll ? [{ label: 'All Tasks', value: 'all' as const }] : []),
          { label: 'Overdue', value: 'overdue' },
          { label: 'Completed', value: 'done' },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState title="No tasks here" description="Try switching task views or create a new task." />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((t) => {
            const overdue = t.status !== 'Done' && isOverdueDate(t.dueDate);
            const assignee = team.find((m) => m.id === t.assigneeId);
            const proj = projects.find((p) => p.id === t.projectId);
            return (
              <ListCard key={t.id} onClick={() => setSelectedTaskId(t.id)} showChevron>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-[#20202A]">
                      <span className="truncate">{t.title}</span>
                      {overdue && <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-600" />}
                    </div>
                    <div className="mt-0.5 text-xs text-[#777783]">
                      {proj?.name ?? 'Internal'} · {assignee?.name}
                    </div>
                  </div>
                  <StatusBadge label={t.status} />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px]">
                  <StatusBadge label={t.priority} />
                  <span className={overdue ? 'font-semibold text-red-600' : 'text-[#777783]'}>
                    Due {formatDate(t.dueDate)}
                  </span>
                </div>
              </ListCard>
            );
          })}
        </div>
      )}

      {/* Task Detail Bottom Sheet */}
      <BottomSheet
        open={Boolean(selectedTask)}
        onClose={() => setSelectedTaskId(null)}
        title={selectedTask?.title ?? 'Task'}
      >
        {selectedTask && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <StatusBadge label={selectedTask.priority} />
                {(canCreateAssign || selectedTask.assigneeId === currentUser.id) && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditTitle(selectedTask.title);
                      setEditDesc(selectedTask.description);
                      setEditPriority(selectedTask.priority);
                      setEditDueDate(selectedTask.dueDate.slice(0, 10));
                      setEditAssigneeId(selectedTask.assigneeId);
                      setEditOpen(true);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                )}
              </div>
              <Select
                value={selectedTask.status}
                onChange={(e) => {
                  changeTaskStatus(selectedTask.id, e.target.value as TaskStatus);
                  toast({ title: `Task moved to ${e.target.value}` });
                }}
                className="h-10 w-40"
              >
                {TASK_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </div>

            <p className="text-sm text-[#777783]">{selectedTask.description || 'No description.'}</p>

            <div className="border-t border-[#EEEEF1] pt-3">
              <div className="text-xs font-semibold text-[#20202A]">Subtasks</div>
              <div className="mt-2 space-y-2">
                {selectedTask.subtasks.map((st) => (
                  <label key={st.id} className="flex items-center gap-2.5 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={st.done}
                      onChange={() => toggleSubtask(selectedTask.id, st.id)}
                      className="h-4 w-4 accent-[#F20B87]"
                    />
                    <span className={st.done ? 'line-through text-[#777783]' : ''}>{st.title}</span>
                  </label>
                ))}
              </div>
              <div className="mt-2.5 flex gap-2">
                <Input
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  placeholder="Add subtask..."
                  className="h-10"
                />
                <Button
                  size="sm"
                  variant="outline"
                  className="h-10"
                  onClick={() => {
                    if (!newSubtaskTitle.trim()) return;
                    addSubtask(selectedTask.id, newSubtaskTitle.trim());
                    setNewSubtaskTitle('');
                  }}
                >
                  Add
                </Button>
              </div>
            </div>

            <div className="border-t border-[#EEEEF1] pt-3">
              <div className="text-xs font-semibold text-[#20202A]">Comments</div>
              <div className="mt-2 space-y-2">
                {selectedTask.comments.map((c) => {
                  const author = team.find((m) => m.id === c.authorId);
                  return (
                    <div key={c.id} className="rounded-lg bg-[#F7F7F9] p-2.5 text-xs">
                      <span className="font-semibold">{author?.name}: </span>
                      <span>{c.body}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-2.5 flex gap-2">
                <Input
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a comment..."
                  className="h-10"
                />
                <Button
                  size="sm"
                  className="h-10"
                  onClick={() => {
                    if (!newComment.trim()) return;
                    addTaskComment(selectedTask.id, newComment.trim());
                    setNewComment('');
                    toast({ title: 'Comment posted' });
                  }}
                >
                  Post
                </Button>
              </div>
            </div>
          </div>
        )}
      </BottomSheet>

      {/* Create Task Bottom Sheet */}
      <BottomSheet open={editOpen} onClose={() => setEditOpen(false)} title="Edit Task">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!selectedTask || !editTitle.trim()) return;
            updateTask(selectedTask.id, {
              title: editTitle.trim(),
              description: editDesc.trim(),
              priority: editPriority,
              dueDate: editDueDate || selectedTask.dueDate,
              ...(canCreateAssign && editAssigneeId ? { assigneeId: editAssigneeId } : {}),
            });
            setEditOpen(false);
            toast({ title: 'Task updated' });
          }}
          className="space-y-3.5"
        >
          <Input required className="h-11" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} placeholder="Task title *" />
          <div className="grid grid-cols-2 gap-2.5">
            <Select
              disabled={!canCreateAssign}
              value={editAssigneeId}
              onChange={(e) => setEditAssigneeId(e.target.value)}
              className="h-11"
            >
              {team.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
            <Select value={editPriority} onChange={(e) => setEditPriority(e.target.value as Priority)} className="h-11">
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </Select>
          </div>
          <Input type="date" required className="h-11" value={editDueDate} onChange={(e) => setEditDueDate(e.target.value)} />
          <Textarea rows={2} value={editDesc} onChange={(e) => setEditDesc(e.target.value)} placeholder="Description" />
          <Button type="submit" className="h-11 w-full justify-center">Save Changes</Button>
        </form>
      </BottomSheet>

      {/* Create Task Bottom Sheet */}
      <BottomSheet open={createOpen} onClose={() => setCreateOpen(false)} title="Create Task">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <Input
            required
            className="h-11"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title *"
          />
          <Select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="h-11">
            <option value="">Internal / No Project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-2 gap-2.5">
            <Select
              disabled={!canCreateAssign}
              value={canCreateAssign ? assigneeId : currentUser.id}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="h-11"
            >
              {team.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
            <Select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="h-11"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </Select>
          </div>
          <Input
            type="date"
            required
            className="h-11"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
          <Textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
          />
          <Button type="submit" className="h-11 w-full justify-center">
            Create Task
          </Button>
        </form>
      </BottomSheet>
    </div>
  );
}
