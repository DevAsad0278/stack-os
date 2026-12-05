import React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => {
    const variants = {
      primary:
        'bg-[#F20B87] text-white hover:bg-[#BD078F] focus-visible:ring-[#F20B87]/30 border border-transparent',
      secondary:
        'bg-[#70005F] text-white hover:bg-[#59004c] focus-visible:ring-[#70005F]/30 border border-transparent',
      outline:
        'bg-white text-[#20202A] border border-[#EEEEF1] hover:bg-[#F7F7F9] focus-visible:ring-[#20202A]/15',
      ghost:
        'bg-transparent text-[#777783] hover:bg-[#F7F7F9] hover:text-[#20202A] border border-transparent',
      danger:
        'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500/30 border border-transparent',
    };

    const sizes = {
      sm: 'h-8 px-3 text-xs rounded-lg',
      md: 'h-[38px] px-4 text-sm rounded-[9px]',
      icon: 'h-9 w-9 rounded-[9px] p-0 justify-center',
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center gap-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer whitespace-nowrap',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
