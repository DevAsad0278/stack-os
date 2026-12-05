import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('rounded-xl border border-[#EEEEF1] bg-white', className)}>{children}</div>
  );
}

export function CardHeader({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-2 border-b border-[#EEEEF1] px-5 py-4',
        className
      )}
    >
      <div>
        <h2 className="text-sm font-semibold text-[#20202A]">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-[#777783]">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  href,
  accent = false,
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  href?: string;
  accent?: boolean;
  icon?: React.ReactNode;
}) {
  const inner = (
    <div
      className={cn(
        'group rounded-xl border bg-white p-4 transition-colors',
        accent ? 'border-[#F20B87]/30' : 'border-[#EEEEF1]',
        href && 'hover:border-[#BD078F]/50'
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#777783]">{label}</span>
        {icon ? (
          <span className="text-[#777783]">{icon}</span>
        ) : href ? (
          <ArrowUpRight className="h-3.5 w-3.5 text-[#777783] opacity-0 transition-opacity group-hover:opacity-100" />
        ) : null}
      </div>
      <div className="mt-2 text-xl font-semibold tracking-tight text-[#20202A] tabular-nums">
        {value}
      </div>
      {hint && <p className="mt-1 text-xs text-[#777783]">{hint}</p>}
    </div>
  );

  if (href) {
    return <Link href={href}>{inner}</Link>;
  }
  return inner;
}
