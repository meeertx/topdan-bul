import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Clock,
  MapPin,
  Package,
  Star,
} from 'lucide-react';
import { FavoriteButton } from '@/components/company/FavoriteButton';
import { WhatsAppButton } from '@/components/company/WhatsAppButton';
import { COMPANY_TYPES } from '@/lib/constants';
import { cn, formatNumber } from '@/lib/utils';
import type { CompanyWithSpecialties } from '@/types/database';

export interface CompanyCardProps {
  company: CompanyWithSpecialties;
  isFavorited?: boolean;
  isAuthenticated?: boolean;
  priority?: boolean;
  className?: string;
}

export function CompanyCard({
  company,
  isFavorited = false,
  isAuthenticated = false,
  priority = false,
  className,
}: CompanyCardProps) {
  const typeMeta = COMPANY_TYPES.find((t) => t.value === company.company_type);
  const allSubTags = Array.from(
    new Set(
      company.company_specialties.flatMap((spec) =>
        spec.sub_tags.length > 0 ? spec.sub_tags : [spec.main_category]
      )
    )
  ).slice(0, 4);

  const primaryCategory = company.company_specialties[0]?.main_category;

  return (
    <article
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition-all duration-200 hover:border-blue-300 hover:shadow-card-hover',
        className
      )}
    >
      {/* Üst Kapak Görseli */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <Link
          href={`/firma/${company.slug}`}
          className="relative block h-full w-full"
        >
          {company.cover_image_url ? (
            <Image
              src={company.cover_image_url}
              alt={company.name}
              fill
              priority={priority}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-brand-soft to-blue-100/70 text-brand-corporate">
              <Building2 className="h-10 w-10 opacity-60" />
              <span className="mt-1.5 text-xs font-semibold opacity-75">
                {company.district} Tekstil
              </span>
            </div>
          )}
        </Link>

        {/* Sol Üst Rozetler */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          {company.is_verified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#0284C7] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              <BadgeCheck className="h-3.5 w-3.5" />
              Onaylı
            </span>
          )}
          {company.is_featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-navy/90 px-2.5 py-1 text-[11px] font-bold text-blue-100 shadow-sm backdrop-blur-sm">
              <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
              Öne Çıkan
            </span>
          )}
        </div>

        {/* Sağ Üst Favori Butonu */}
        <div className="absolute right-3 top-3">
          <FavoriteButton
            companyId={company.id}
            initialFavorited={isFavorited}
            isAuthenticated={isAuthenticated}
          />
        </div>

        {/* Sol Alt Firma Tipi */}
        {typeMeta && (
          <div className="absolute bottom-3 left-3">
            <span
              className={cn(
                'inline-flex items-center rounded-lg border px-2.5 py-1 text-[11px] font-bold shadow-sm backdrop-blur-sm bg-white/95 text-brand-corporate border-blue-100'
              )}
            >
              {typeMeta.shortLabel}
            </span>
          </div>
        )}
      </div>

      {/* İçerik Alanı */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex min-w-0 items-center gap-1 font-semibold text-brand-corporate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-primary" />
            <span className="truncate">
              {company.district}
              {company.neighborhood ? `, ${company.neighborhood}` : ''}
            </span>
          </span>
          {primaryCategory && (
            <span className="shrink-0 max-w-[45%] truncate font-medium text-slate-400">
              {primaryCategory}
            </span>
          )}
        </div>

        <Link
          href={`/firma/${company.slug}`}
          className="mt-2 font-display text-base sm:text-lg font-bold leading-snug text-brand-navy transition-colors group-hover:text-brand-primary line-clamp-2"
        >
          {company.name}
        </Link>

        {company.description && (
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-500 line-clamp-2">
            {company.description}
          </p>
        )}

        {/* MOQ ve Termin Metrik Şeridi */}
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-brand-bg border border-slate-100 p-2.5">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-primary">
              <Package className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase text-slate-400">
                Min. Sipariş
              </p>
              <p className="text-xs font-bold text-brand-navy truncate">
                {formatNumber(company.min_order_qty)} Adet
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-primary">
              <Clock className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase text-slate-400">
                Ort. Termin
              </p>
              <p className="text-xs font-bold text-brand-navy truncate">
                {company.lead_time_days} Gün
              </p>
            </div>
          </div>
        </div>

        {/* Uzmanlık Etiketleri */}
        {allSubTags.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {allSubTags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-brand-soft border border-brand-soft-border px-2 py-0.5 text-[11px] font-semibold text-brand-corporate"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Aksiyon Butonları */}
        <div className="mt-auto pt-4 flex items-center gap-2">
          <WhatsAppButton
            companyId={company.id}
            companyName={company.name}
            phoneNumber={company.whatsapp_number}
            label="WhatsApp"
            size="sm"
            className="flex-1"
          />
          <Link
            href={`/firma/${company.slug}`}
            className="inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-brand-navy transition-colors hover:border-brand-primary hover:bg-brand-soft hover:text-brand-primary"
          >
            <span>İncele</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
