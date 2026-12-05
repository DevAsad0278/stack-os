'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export function BottomSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#20202A]/45" role="dialog" aria-modal="true">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-[#EEEEF1] bg-white pb-6 shadow-xl">
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-[#EEEEF1]" />
        <div className="flex items-center justify-between border-b border-[#EEEEF1] px-4 py-3">
          <h3 className="text-sm font-semibold text-[#20202A]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#777783] hover:bg-[#F7F7F9]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
