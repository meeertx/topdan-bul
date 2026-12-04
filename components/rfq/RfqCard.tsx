import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  Layers,
  MessageSquare,
  Package,
  Tag,
} from 'lucide-react';
import { REQUEST_TYPE_LABEL_MAP } from '@/lib/constants';
import { cn, formatNumber, formatRelativeDate, formatTRY } from '@/lib/utils';
import type { RfqWithMeta } from '@/types/database';

export interface RfqCardProps {
  rfq: RfqWithMeta;
  className?: string;
}

export function RfqCard({ rfq, className }: RfqCardProps) {
  const buyerLabel =
    rfq.buyer?.company_name?.trim() || rfq.buyer?.full_name || 'Marka Sahibi';

  return (
    <article
      className={cn(
        'group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition-all duration-200 hover:border-brand-primary hover:shadow-card-hover',
        className
      )}
    >
      <div>
        {/* Üst Etiket Satırı */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-brand-soft border border-brand-soft-border px-2.5 py-0.5 text-[11px] font-bold text-brand-corporate">
              {REQUEST_TYPE_LABEL_MAP[rfq.request_type]}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              <Tag className="h-3 w-3 text-slate-400" />
              {rfq.main_category}
            </span>
          </div>

          <span className="text-xs font-medium text-slate-400">
            {formatRelativeDate(rfq.created_at)}
          </span>
        </div>

        {/* Başlık */}
        <Link
          href={`/talepler/${rfq.id}`}
          className="mt-3 block font-display text-base sm:text-lg font-bold leading-snug text-brand-navy transition-colors group-hover:text-brand-primary line-clamp-2"
        >
          {rfq.title}
        </Link>

        {/* Kumaş / Teknik Detay */}
        {rfq.fabric_specs && (
          <div className="mt-2.5 flex items-start gap-2 text-xs sm:text-sm text-slate-600">
            <Layers className="h-4 w-4 text-brand-primary shrink-0 mt-0.5" />
            <p className="line-clamp-2">{rfq.fabric_specs}</p>
          </div>
        )}

        {/* Sayısal Metrik Kutuları */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5 rounded-xl bg-brand-bg border border-slate-100 p-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase text-slate-400">
              Miktar
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs sm:text-sm font-bold text-brand-navy">
              <Package className="h-3.5 w-3.5 text-brand-primary shrink-0" />
              <span className="truncate">{formatNumber(rfq.quantity)}</span>
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase text-slate-400">
              Hedef Fiyat
            </p>
            <p className="mt-0.5 text-xs sm:text-sm font-bold text-brand-corporate truncate">
              {formatTRY(rfq.target_unit_price)}
            </p>
          </div>
          <div className="col-span-2 sm:col-span-1 min-w-0">
            <p className="text-[10px] font-semibold uppercase text-slate-400">
              Termin
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-bold text-slate-700 truncate">
              <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{rfq.deadline_text ?? 'Esnek'}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Alt Bilgi ve CTA */}
      <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs text-slate-500 min-w-0">
          <span className="truncate font-medium text-slate-600">
            {buyerLabel}
          </span>
          {typeof rfq.offers_count === 'number' && (
            <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-brand-primary shrink-0">
              <MessageSquare className="h-3 w-3" />
              {rfq.offers_count} Teklif
            </span>
          )}
        </div>

        <Link
          href={`/talepler/${rfq.id}`}
          className="inline-flex items-center gap-1 rounded-lg bg-brand-primary px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-brand-primary-hover shrink-0"
        >
          <span>Teklif Ver</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
