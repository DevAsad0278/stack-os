import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ListCard({
  href,
  onClick,
  children,
  className,
  showChevron = false,
}: {
  href?: string;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
  showChevron?: boolean;
}) {
  const base = cn(
    'flex w-full items-center justify-between gap-3 rounded-xl border border-[#EEEEF1] bg-white p-3.5 text-left transition-colors active:bg-[#F7F7F9]',
    (href || onClick) && 'hover:border-[#BD078F]/40 cursor-pointer',
    className
  );

  if (href) {
    return (
      <Link href={href} className={base}>
        <div className="min-w-0 flex-1">{children}</div>
        {showChevron && <ChevronRight className="h-4 w-4 shrink-0 text-[#777783]" />}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={base}>
        <div className="min-w-0 flex-1">{children}</div>
        {showChevron && <ChevronRight className="h-4 w-4 shrink-0 text-[#777783]" />}
      </button>
    );
  }

  return (
    <div className={base}>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
