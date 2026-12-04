import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'slate' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'outline';
  size?: 'sm' | 'md';
}

export function Badge({
  className,
  variant = 'slate',
  size = 'sm',
  children,
  ...props
}: BadgeProps) {
  const base = 'inline-flex items-center font-medium rounded-full';

  const variants = {
    slate: 'bg-slate-800 text-slate-300 border border-slate-700/60',
    emerald: 'bg-emerald-950/70 text-emerald-400 border border-emerald-800/60',
    amber: 'bg-amber-950/70 text-amber-400 border border-amber-800/60',
    rose: 'bg-rose-950/70 text-rose-400 border border-rose-800/60',
    indigo: 'bg-indigo-950/70 text-indigo-400 border border-indigo-800/60',
    outline: 'border border-slate-700 text-slate-300 bg-transparent',
  };

  const sizes = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
  };

  return (
    <span
      className={twMerge(clsx(base, variants[variant], sizes[size], className))}
      {...props}
    >
      {children}
    </span>
  );
}

