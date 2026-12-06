import React from 'react';

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
      <div className="min-w-[180px] flex-1">
        <h1 className="text-lg font-semibold tracking-tight text-[#20202A]">{title}</h1>
        {description && <p className="mt-0.5 text-xs text-[#777783]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
