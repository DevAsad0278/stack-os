'use client';

import React, { useState } from 'react';
import { Bot, Send, ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import {
  buildMonthlyCashflowSeries,
  calcFinanceSummary,
  calcInvoiceAmounts,
} from '@/lib/selectors';
import { useOSStore } from '@/lib/store/os-store';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  basis?: string;
}

const SAMPLE_PROMPTS = [
  'What is the total revenue received this month?',
  'Which invoices are overdue?',
  'Which projects have deadlines approaching?',
  'Which team members have the most open tasks?',
  'Compare revenue and expenses for the last three months.',
];

export default function AssistantPage() {
  const {
    activeRole,
    income,
    expenses,
    invoices,
    payments,
    projects,
    tasks,
    team,
    clients,
    settings,
  } = useOSStore();

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm-welcome',
      role: 'assistant',
      text: `Hello! I am the prototype AI Business Assistant for STACK FELLOWS OS. I answer questions strictly from your authorized, in-app sample records for your current role (${activeRole}). No external AI API is called in this frontend prototype.`,
      basis: 'Scope: Local prototype store · Role: ' + activeRole,
    },
  ]);

  const canViewFinance = hasCapability(activeRole, 'finance.view');
  const canViewAllTasks = hasCapability(activeRole, 'tasks.viewAll');

  const answerQuestion = (q: string): { text: string; basis: string } => {
    const lower = q.toLowerCase();

    if (
      lower.includes('revenue') ||
      lower.includes('income') ||
      lower.includes('expense') ||
      lower.includes('invoice') ||
      lower.includes('overdue') ||
      lower.includes('compare')
    ) {
      if (!canViewFinance) {
        return {
          text: `Access restricted: Your current role (${activeRole}) is not authorized to query company financial, invoice or expense records.`,
          basis: 'RBAC policy enforced for ' + activeRole,
        };
      }

      if (lower.includes('overdue')) {
        const overdueInvs = invoices.filter((i) => i.status === 'Overdue');
        if (overdueInvs.length === 0) {
          return {
            text: 'There are currently 0 overdue invoices in the sample workspace.',
            basis: 'Basis: Issued invoices as of 05 Dec 2026',
          };
        }
        const list = overdueInvs
          .map((i) => {
            const client = clients.find((c) => c.id === i.clientId)?.name ?? 'Client';
            const { balanceDue } = calcInvoiceAmounts(i, payments);
            return `${i.number} (${client}): ${formatCurrency(balanceDue, settings.defaultCurrency)} due ${i.dueDate}`;
          })
          .join('; ');
        return {
          text: `Overdue invoices (${overdueInvs.length}): ${list}.`,
          basis: 'Basis: Recorded invoices & confirmed payments as of 05 Dec 2026',
        };
      }

      if (lower.includes('compare') || lower.includes('three months')) {
        const series = buildMonthlyCashflowSeries(income, expenses).slice(-3);
        const summary = series
          .map(
            (m) =>
              `${m.month}: Income ${formatCurrency(m.income, settings.defaultCurrency)}, Expenses ${formatCurrency(m.expenses, settings.defaultCurrency)}`
          )
          .join(' | ');
        return {
          text: `Last 3 months cash flow — ${summary}.`,
          basis: 'Basis: Confirmed income & expense records (Oct–Dec 2026)',
        };
      }

      const summary = calcFinanceSummary(income, expenses, invoices, payments, 'month');
      return {
        text: `For December 2026, recorded revenue received is ${formatCurrency(summary.revenueReceived, settings.defaultCurrency)}, confirmed expenses paid are ${formatCurrency(summary.expensesPaid, settings.defaultCurrency)}, and net cash movement is ${formatCurrency(summary.netCashMovement, settings.defaultCurrency)}.`,
        basis: 'Basis: Confirmed income & expense records for Dec 2026',
      };
    }

    if (lower.includes('deadline') || lower.includes('project')) {
      const upcoming = projects
        .filter((p) => p.status === 'In Progress' || p.status === 'Review')
        .sort((a, b) => a.targetDeadline.localeCompare(b.targetDeadline))
        .slice(0, 4)
        .map((p) => `${p.name} (due ${p.targetDeadline}, ${p.status})`)
        .join('; ');
      return {
        text: `Active projects with upcoming deadlines: ${upcoming}.`,
        basis: 'Basis: Active projects in workspace',
      };
    }

    if (lower.includes('task') || lower.includes('workload') || lower.includes('team')) {
      if (!canViewAllTasks) {
        return {
          text: `Team-wide task workload is restricted for ${activeRole}. Please check "My Tasks" on the Tasks page.`,
          basis: 'RBAC policy enforced for ' + activeRole,
        };
      }
      const counts = team
        .map((m) => ({
          name: m.name,
          open: tasks.filter((t) => t.assigneeId === m.id && t.status !== 'Done').length,
        }))
        .sort((a, b) => b.open - a.open)
        .slice(0, 3)
        .map((x) => `${x.name} (${x.open} open)`)
        .join(', ');
      return {
        text: `Team members with the most open tasks: ${counts}.`,
        basis: 'Basis: Non-completed tasks across team directory',
      };
    }

    return {
      text: 'Try asking about December revenue, overdue invoices, upcoming project deadlines, or team open tasks.',
      basis: 'Prototype deterministic responder',
    };
  };

  const sendPrompt = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = answerQuestion(trimmed);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: trimmed },
      { id: `a-${Date.now() + 1}`, role: 'assistant', text: reply.text, basis: reply.basis },
    ]);
    setInput('');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="AI Business Assistant"
        description="Permission-scoped business Q&A (Frontend Prototype — local deterministic preview, no live AI API)."
      />

      <div className="flex items-center gap-2 rounded-xl border border-[#EEEEF1] bg-[#F7F7F9]/70 px-4 py-2.5 text-xs text-[#777783]">
        <ShieldCheck className="h-4 w-4 text-[#70005F]" />
        <span>
          Answers are scoped to your active role (<strong>{activeRole}</strong>) and cite the exact
          date range and data basis.
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {SAMPLE_PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => sendPrompt(p)}
            className="rounded-lg border border-[#EEEEF1] bg-white px-3 py-1.5 text-xs text-[#20202A] hover:border-[#BD078F]/50 hover:bg-[#F7F7F9] cursor-pointer"
          >
            {p}
          </button>
        ))}
      </div>

      <Card className="flex flex-col overflow-hidden">
        <div className="max-h-[420px] space-y-4 overflow-y-auto p-5">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'assistant' && (
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#70005F]/10 text-[#70005F]">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-xl rounded-xl px-4 py-2.5 text-sm ${
                  m.role === 'user'
                    ? 'bg-[#70005F] text-white'
                    : 'border border-[#EEEEF1] bg-[#F7F7F9]/70 text-[#20202A]'
                }`}
              >
                <p>{m.text}</p>
                {m.basis && <p className="mt-1.5 text-[11px] text-[#777783]">{m.basis}</p>}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="flex gap-2 border-t border-[#EEEEF1] p-3"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about company data..."
          />
          <Button type="submit" size="sm">
            <Send className="h-3.5 w-3.5" />
            Ask
          </Button>
        </form>
      </Card>
    </div>
  );
}
