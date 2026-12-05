import React from 'react';
import { Inbox } from 'lucide-react';

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#EEEEF1] bg-[#F7F7F9]/50 px-6 py-12 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#EEEEF1] bg-white text-[#777783]">
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>
      <h3 className="mt-3 text-sm font-semibold text-[#20202A]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-[#777783]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
