'use client';

import * as React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowUpDown, Loader2 } from 'lucide-react';

export interface SortOption {
  value: string;
  label: string;
}

interface SortSelectProps {
  options: readonly SortOption[];
  currentValue: string;
  paramName?: string;
  ariaLabel?: string;
}

export function SortSelect({
  options,
  currentValue,
  paramName = 'sort',
  ariaLabel = 'Sıralama',
}: SortSelectProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = React.useTransition();

  function handleChange(nextValue: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!nextValue || nextValue === options[0]?.value) {
      params.delete(paramName);
    } else {
      params.set(paramName, nextValue);
    }
    params.delete('page');
    const qs = params.toString();
    window.dispatchEvent(new Event('topdanbul:nav-start'));
    startTransition(() => {
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  return (
    <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-sm transition-colors hover:border-blue-300">
      {isPending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-primary shrink-0" />
      ) : (
        <ArrowUpDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
      )}
      <select
        id={`sort-${paramName}`}
        name={paramName}
        aria-label={ariaLabel}
        value={currentValue}
        disabled={isPending}
        onChange={(e) => handleChange(e.target.value)}
        className="bg-transparent text-xs sm:text-sm font-semibold text-brand-navy focus:outline-none cursor-pointer pr-1 disabled:opacity-60"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
