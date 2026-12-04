'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Package,
  Trash2,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { withdrawOfferAction } from '@/actions/rfq.actions';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { EmptyState } from '@/components/shared/EmptyState';
import { REQUEST_TYPE_LABEL_MAP } from '@/lib/constants';
import { formatNumber, formatRelativeDate, formatTRY } from '@/lib/utils';
import type { OfferWithRequest } from '@/types/database';

interface SupplierOffersListProps {
  initialOffers: OfferWithRequest[];
}

export function SupplierOffersList({
  initialOffers,
}: SupplierOffersListProps) {
  const [offers, setOffers] = React.useState<OfferWithRequest[]>(initialOffers);
  const [withdrawTarget, setWithdrawTarget] =
    React.useState<OfferWithRequest | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function handleConfirmWithdraw() {
    if (!withdrawTarget) return;
    setBusy(true);
    try {
      const res = await withdrawOfferAction(withdrawTarget.id);
      if (!res.success) {
        toast.error(res.message);
        return;
      }
      setOffers((prev) => prev.filter((item) => item.id !== withdrawTarget.id));
      toast.success(res.message);
      setWithdrawTarget(null);
    } catch {
      toast.error('Teklif geri çekilirken bir hata oluştu.');
    } finally {
      setBusy(false);
    }
  }

  if (offers.length === 0) {
    return (
      <EmptyState
        title="Henüz Hiç Teklif Göndermediniz"
        description="Açık üretim talepleri pazarını inceleyip uzmanlık alanınıza uygun giyim markalarına hemen teklif verebilirsiniz."
        actionLabel="Açık Taleplere Göz At"
        actionHref="/talepler"
        secondaryActionLabel="Firma Profilimi Düzenle"
        secondaryActionHref="/panel/firmam"
      />
    );
  }

  return (
    <>
      <div className="space-y-4">
        {offers.map((offer) => {
          const quantity = offer.request?.quantity ?? 0;
          const total = quantity * offer.estimated_unit_price;

          return (
            <article
              key={offer.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {offer.status === 'accepted' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Kabul Edildi
                      </span>
                    ) : offer.status === 'rejected' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
                        <XCircle className="h-3.5 w-3.5" />
                        Reddedildi
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                        <Clock className="h-3.5 w-3.5" />
                        Değerlendiriliyor
                      </span>
                    )}

                    {offer.request && (
                      <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-bold text-brand-corporate">
                        {REQUEST_TYPE_LABEL_MAP[offer.request.request_type]}
                      </span>
                    )}

                    <span className="text-xs text-slate-400">
                      {formatRelativeDate(offer.created_at)}
                    </span>
                  </div>

                  {offer.request ? (
                    <Link
                      href={`/talepler/${offer.request.id}`}
                      className="block font-display text-base sm:text-lg font-bold text-brand-navy hover:text-brand-primary"
                    >
                      {offer.request.title}
                    </Link>
                  ) : (
                    <p className="font-bold text-slate-600">Silinmiş Talep</p>
                  )}

                  {offer.company && (
                    <p className="text-xs font-medium text-slate-500">
                      Teklif veren firma:{' '}
                      <strong className="text-slate-700">
                        {offer.company.name}
                      </strong>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 self-start">
                  {offer.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => setWithdrawTarget(offer)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Geri Çek
                    </button>
                  )}
                  {offer.request && (
                    <Link
                      href={`/talepler/${offer.request.id}`}
                      className="btn-secondary text-xs"
                    >
                      Talebi Gör
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-xl bg-brand-bg border border-slate-100 p-3.5">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Birim Teklifiniz
                  </p>
                  <p className="mt-0.5 font-display text-sm sm:text-base font-extrabold text-brand-corporate truncate">
                    {formatTRY(offer.estimated_unit_price)}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Toplam Tutar
                  </p>
                  <p className="mt-0.5 font-display text-sm sm:text-base font-bold text-brand-navy truncate">
                    {quantity > 0 ? formatTRY(total) : '-'}
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-1 min-w-0">
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Teslim &amp; Adet
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs sm:text-sm font-bold text-slate-700">
                    <Package className="h-3.5 w-3.5 text-brand-primary shrink-0" />
                    <span className="truncate">
                      {offer.estimated_days} Gün • {formatNumber(quantity)}
                    </span>
                  </p>
                </div>
              </div>

              <p className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {offer.message}
              </p>
            </article>
          );
        })}
      </div>

      <ConfirmModal
        open={Boolean(withdrawTarget)}
        title="Teklifi Geri Çek"
        description={`"${withdrawTarget?.request?.title ?? 'Bu talep'}" için gönderdiğiniz ${formatTRY(withdrawTarget?.estimated_unit_price)} birim fiyatlı teklifi geri çekmek istediğinize emin misiniz?`}
        confirmLabel="Evet, Geri Çek"
        cancelLabel="Vazgeç"
        variant="danger"
        busy={busy}
        onConfirm={() => void handleConfirmWithdraw()}
        onCancel={() => setWithdrawTarget(null)}
      />
    </>
  );
}
