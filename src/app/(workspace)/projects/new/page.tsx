'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import { PermissionDenied } from '@/components/ui/permission-denied';
import { hasCapability } from '@/lib/permissions';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';

const projectSchema = z.object({
  name: z.string().min(3, 'Project name is required'),
  clientId: z.string().min(1, 'Client is required'),
  projectType: z.string().min(2, 'Project type is required'),
  budget: z.coerce.number().min(0, 'Budget must be 0 or greater'),
  startDate: z.string().min(1, 'Start date is required'),
  targetDeadline: z.string().min(1, 'Target deadline is required'),
  managerId: z.string().min(1, 'Project manager is required'),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']),
  status: z.enum(['Planning', 'In Progress', 'Review', 'Completed', 'Delivered', 'On Hold', 'Cancelled']),
  description: z.string().min(5, 'Brief scope description is required'),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

export default function NewProjectPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { clients, team, activeRole, addProject } = useOSStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      clientId: clients[0]?.id ?? '',
      projectType: 'Web Application',
      budget: 500000,
      startDate: '2026-12-05',
      targetDeadline: '2027-01-31',
      managerId: team.find((m) => m.role === 'Project Manager')?.id ?? team[0]?.id ?? 'usr-2',
      priority: 'Medium',
      status: 'Planning',
    },
  });

  if (!hasCapability(activeRole, 'projects.manage')) {
    return <PermissionDenied />;
  }

  const onSubmit = (values: ProjectFormValues) => {
    const created = addProject({
      ...values,
      memberIds: [values.managerId],
    });
    toast({ title: 'Project created', description: `${created.reference} — ${created.name}` });
    router.push(`/projects/${created.id}`);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Create Project"
        description="Set up a new delivery project linked to a client account."
        actions={
          <Link href="/projects">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Projects
            </Button>
          </Link>
        }
      />

      <Card className="p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Project Name *</label>
              <Input {...register('name')} placeholder="e.g. PakAgro Dealer Portal" />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Client *</label>
              <Select {...register('clientId')}>
                {clients
                  .filter((c) => c.status !== 'Archived')
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Project Type *</label>
              <Input {...register('projectType')} placeholder="Web Application, Mobile App, Retainer..." />
              {errors.projectType && (
                <p className="mt-1 text-xs text-red-600">{errors.projectType.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Agreed Budget (PKR)</label>
              <Input type="number" {...register('budget')} />
              {errors.budget && <p className="mt-1 text-xs text-red-600">{errors.budget.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Project Manager *</label>
              <Select {...register('managerId')}>
                {team.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.role})
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Start Date *</label>
              <Input type="date" {...register('startDate')} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Target Deadline *</label>
              <Input type="date" {...register('targetDeadline')} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Priority</label>
              <Select {...register('priority')}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Initial Status</label>
              <Select {...register('status')}>
                <option value="Planning">Planning</option>
                <option value="In Progress">In Progress</option>
                <option value="Review">Review</option>
                <option value="On Hold">On Hold</option>
              </Select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Description & Scope *</label>
              <Textarea rows={3} {...register('description')} placeholder="Key deliverables and scope..." />
              {errors.description && (
                <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-[#EEEEF1] pt-4">
            <Link href="/projects">
              <Button variant="outline">Cancel</Button>
            </Link>
            <Button type="submit">Create Project</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
