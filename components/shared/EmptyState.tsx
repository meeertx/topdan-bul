import * as React from 'react';
import Link from 'next/link';
import { SearchX } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  secondaryActionLabel?: string;
  secondaryActionHref?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  secondaryActionLabel,
  secondaryActionHref,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center',
        className
      )}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-primary border border-brand-soft-border">
        {icon ?? <SearchX className="h-7 w-7" />}
      </div>

      <h3 className="font-display text-lg font-bold text-brand-navy">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
        {description}
      </p>

      {(actionLabel || secondaryActionLabel) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && actionHref && (
            <Link href={actionHref} className="btn-primary">
              {actionLabel}
            </Link>
          )}
          {actionLabel && !actionHref && onAction && (
            <button type="button" onClick={onAction} className="btn-primary">
              {actionLabel}
            </button>
          )}
          {secondaryActionLabel && secondaryActionHref && (
            <Link href={secondaryActionHref} className="btn-secondary">
              {secondaryActionLabel}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
