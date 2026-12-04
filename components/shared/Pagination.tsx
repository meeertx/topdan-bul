import * as React from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  buildPageHref: (page: number) => string;
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  buildPageHref,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const pages: number[] = [];
  const startPage = Math.max(1, currentPage - 2);
  const endPage = Math.min(totalPages, currentPage + 2);
  for (let p = startPage; p <= endPage; p += 1) {
    pages.push(p);
  }

  return (
    <nav
      aria-label="Sayfalama"
      className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-card"
    >
      <p className="text-xs font-medium text-slate-500">
        Toplam <strong className="text-brand-navy">{totalItems}</strong> kayıttan{' '}
        <strong className="text-brand-navy">
          {startItem}–{endItem}
        </strong>{' '}
        arası gösteriliyor
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {currentPage > 1 ? (
          <Link
            href={buildPageHref(currentPage - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Önceki
          </Link>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-300 cursor-not-allowed">
            <ChevronLeft className="h-3.5 w-3.5" />
            Önceki
          </span>
        )}

        {pages.map((p) => (
          <Link
            key={p}
            href={buildPageHref(p)}
            aria-current={p === currentPage ? 'page' : undefined}
            className={cn(
              'inline-flex h-8 min-w-[32px] items-center justify-center rounded-lg px-2 text-xs font-bold transition-colors',
              p === currentPage
                ? 'bg-brand-primary text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            )}
          >
            {p}
          </Link>
        ))}

        {currentPage < totalPages ? (
          <Link
            href={buildPageHref(currentPage + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Sonraki
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-300 cursor-not-allowed">
            Sonraki
            <ChevronRight className="h-3.5 w-3.5" />
          </span>
        )}
      </div>
    </nav>
  );
}
