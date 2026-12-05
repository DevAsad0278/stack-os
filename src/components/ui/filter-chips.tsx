'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export function FilterChips<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: T; count?: number }[];
  value: T;
  onChange: (val: T) => void;
}) {
  return (
    <div className="flex w-full max-w-full gap-2 overflow-x-auto pb-1 no-scrollbar">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors cursor-pointer',
              active
                ? 'border-[#70005F] bg-[#70005F] text-white'
                : 'border-[#EEEEF1] bg-white text-[#777783] hover:bg-[#F7F7F9] hover:text-[#20202A]'
            )}
          >
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
                  active ? 'bg-white/20 text-white' : 'bg-[#F7F7F9] text-[#777783]'
                )}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
