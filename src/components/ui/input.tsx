import React from 'react';
import { cn } from '@/lib/utils';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'h-9 w-full rounded-[9px] border border-[#EEEEF1] bg-white px-3 text-base sm:text-sm text-[#20202A] placeholder:text-[#777783]/70 focus:border-[#BD078F] focus:outline-none focus:ring-2 focus:ring-[#F20B87]/15 disabled:bg-[#F7F7F9] disabled:text-[#777783]',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'w-full rounded-[9px] border border-[#EEEEF1] bg-white px-3 py-2 text-base sm:text-sm text-[#20202A] placeholder:text-[#777783]/70 focus:border-[#BD078F] focus:outline-none focus:ring-2 focus:ring-[#F20B87]/15 disabled:bg-[#F7F7F9]',
      className
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        'h-9 w-full rounded-[9px] border border-[#EEEEF1] bg-white px-3 text-base sm:text-sm text-[#20202A] focus:border-[#BD078F] focus:outline-none focus:ring-2 focus:ring-[#F20B87]/15 disabled:bg-[#F7F7F9]',
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = 'Select';
