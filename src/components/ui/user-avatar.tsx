'use client';

import { cn } from '@/lib/utils';

type AvatarSize = 'sm' | 'md' | 'lg';

const sizeClasses: Record<AvatarSize, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-xs',
  lg: 'h-12 w-12 text-sm',
};

interface UserAvatarProps {
  name: string;
  avatarInitials: string;
  avatarUrl?: string;
  size?: AvatarSize;
  className?: string;
}

export function UserAvatar({
  name,
  avatarInitials,
  avatarUrl,
  size = 'md',
  className,
}: UserAvatarProps) {
  const baseClass = sizeClasses[size];

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className={cn(
          'shrink-0 rounded-full object-cover border border-border/70',
          baseClass,
          className
        )}
      />
    );
  }

  return (
    <span
      aria-label={name}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-[#70005F] font-semibold text-white',
        baseClass,
        className
      )}
    >
      {avatarInitials}
    </span>
  );
}
