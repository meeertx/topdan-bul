'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  BadgeCheck,
  Check,
  ClipboardList,
  Clock,
  FilePlus2,
  Loader2,
  Lock,
  MapPin,
  Package,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  createClient,
  isBrowserSupabaseConfigured,
} from '@/lib/supabase/client';
import { MOCK_BUYER_OFFERS, MOCK_RFQS } from '@/lib/mock-data';
import {
  closeRfqAction,
  deleteRfqAction,
  reopenRfqAction,
  respondToOfferAction,
} from '@/actions/rfq.actions';
import { WhatsAppButton } from '@/components/company/WhatsAppButton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { REQUEST_TYPE_LABEL_MAP } from '@/lib/constants';
import { formatNumber, formatRelativeDate, formatTRY } from '@/lib/utils';
import type { OfferWithCompany, RfqRequest } from '@/types/database';

interface BuyerRfqItem extends RfqRequest {
  rfq_offers: OfferWithCompany[];
}

export default function TaleplerimPage() {
  const [loading, setLoading] = React.useState(() =>
    isBrowserSupabaseConfigured()
  );
  const [requests, setRequests] = React.useState<BuyerRfqItem[]>([]);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<BuyerRfqItem | null>(
    null
  );
  const [acceptTarget, setAcceptTarget] = React.useState<{
    rfqId: string;
    rfqTitle: string;
    offerId: string;
    companyName: string;
  } | null>(null);
  const [closeOnAccept, setCloseOnAccept] = React.useState(true);

  const loadRequests = React.useCallback(async () => {
    if (!isBrowserSupabaseConfigured()) {
      setRequests(
        MOCK_RFQS.map((rfq) => ({
          ...rfq,
          rfq_offers: MOCK_BUYER_OFFERS[rfq.id] ?? [],
        }))
      );
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('rfq_requests')
        .select(
          '*, rfq_offers(*, company:companies(id, name, slug, district, company_type, is_verified, whatsapp_number, cover_image_url))'
        )
        .eq('buyer_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[TaleplerimPage] Yükleme hatası:', error);
      } else {
        setRequests((data as unknown as BuyerRfqItem[] | null) ?? []);
      }
    } catch (err) {
      console.error('[TaleplerimPage] Beklenmeyen hata:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  async function handleOfferDecision(
    offerId: string,
    status: 'accepted' | 'rejected',
    closeRequest = false
  ) {
    if (!isBrowserSupabaseConfigured()) {
      setRequests((prev) =>
        prev.map((rfq) => {
          const hasOffer = rfq.rfq_offers.some((o) => o.id === offerId);
          return {
            ...rfq,
            status:
              hasOffer && status === 'accepted' && closeRequest
                ? 'closed'
                : rfq.status,
            rfq_offers: rfq.rfq_offers.map((o) =>
              o.id === offerId ? { ...o, status } : o
            ),
          };
        })
      );
      toast.success(
        status === 'accepted'
          ? closeRequest
            ? 'Teklif kabul edildi ve talep yeni tekliflere kapatıldı!'
            : 'Teklif kabul edildi!'
          : 'Teklif reddedildi olarak işaretlendi.'
      );
      setAcceptTarget(null);
      return;
    }
    setBusyId(offerId);
    try {
      const res = await respondToOfferAction({
        offerId,
        status,
        closeRequest,
      });
      if (!res.success) {
        toast.error(res.message);
      } else {
        toast.success(res.message);
        setAcceptTarget(null);
        await loadRequests();
      }
    } catch {
      toast.error('Teklif durumu güncellenemedi.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDeleteRfq() {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;

    if (!isBrowserSupabaseConfigured()) {
      setRequests((prev) => prev.filter((item) => item.id !== targetId));
      toast.success('Üretim talebiniz silindi.');
      setDeleteTarget(null);
      return;
    }

    setBusyId(targetId);
    try {
      const res = await deleteRfqAction(targetId);
      if (!res.success) {
        toast.error(res.message);
      } else {
        toast.success(res.message);
        setDeleteTarget(null);
        await loadRequests();
      }
    } catch {
      toast.error('Talep silinirken bir hata oluştu.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleRequestStatus(rfq: BuyerRfqItem) {
    if (!isBrowserSupabaseConfigured()) {
      const nextStatus = rfq.status === 'open' ? 'closed' : 'open';
      setRequests((prev) =>
        prev.map((item) =>
          item.id === rfq.id ? { ...item, status: nextStatus } : item
        )
      );
      toast.success(
        nextStatus === 'closed'
          ? 'Talebiniz yeni tekliflere kapatıldı.'
          : 'Talebiniz yeniden tekliflere açıldı.'
      );
      return;
    }
    setBusyId(rfq.id);
    try {
      const res =
        rfq.status === 'open'
          ? await closeRfqAction(rfq.id)
          : await reopenRfqAction(rfq.id);

      if (!res.success) {
        toast.error(res.message);
      } else {
        toast.success(res.message);
        await loadRequests();
      }
    } catch {
      toast.error('Talep durumu değiştirilemedi.');
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[360px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <Loader2 className="h-7 w-7 animate-spin text-brand-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-brand-navy flex items-center gap-2">
            <ClipboardList className="h-6 w-6 shrink-0 text-brand-primary" />
            <span>Üretim Taleplerim &amp; Gelen Teklifler</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Yayınladığınız taleplere üreticilerden gelen fiyat ve termin
            tekliflerini karşılaştırın.
          </p>
        </div>

        <Link href="/talep-olustur" className="btn-primary shrink-0 text-xs sm:text-sm">
          <FilePlus2 className="h-4 w-4" />
          Yeni Talep Aç
        </Link>
      </div>

      {requests.length === 0 ? (
        <EmptyState
          title="Henüz Üretim Talebi Oluşturmadınız"
          description="2 dakikada üretim, toptan veya kumaş talebi açın; Merter ve İstanbul'daki uzman firmalardan teklif toplayın."
          actionLabel="İlk Talebini Oluştur"
          actionHref="/talep-olustur"
        />
      ) : (
        <div className="space-y-5">
          {requests.map((rfq) => (
            <section
              key={rfq.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card space-y-5"
            >
              {/* Talep Üst Bilgisi */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={
                        rfq.status === 'open'
                          ? 'rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700'
                          : 'rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-600'
                      }
                    >
                      {rfq.status === 'open' ? 'Açık' : 'Kapalı'}
                    </span>
                    <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-bold text-brand-corporate">
                      {REQUEST_TYPE_LABEL_MAP[rfq.request_type]}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {rfq.main_category}
                    </span>
                    <span className="text-xs text-slate-400">
                      • {formatRelativeDate(rfq.created_at)}
                    </span>
                  </div>

                  <Link
                    href={`/talepler/${rfq.id}`}
                    className="block font-display text-lg font-bold text-brand-navy hover:text-brand-primary"
                  >
                    {rfq.title}
                  </Link>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Package className="h-3.5 w-3.5 text-brand-primary" />
                      {formatNumber(rfq.quantity)} Adet/Kg
                    </span>
                    <span>Hedef: {formatTRY(rfq.target_unit_price)}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {rfq.deadline_text ?? 'Esnek'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === rfq.id}
                    onClick={() => handleToggleRequestStatus(rfq)}
                    className="btn-secondary text-xs"
                  >
                    {busyId === rfq.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : rfq.status === 'open' ? (
                      <Lock className="h-3.5 w-3.5" />
                    ) : (
                      <Unlock className="h-3.5 w-3.5" />
                    )}
                    {rfq.status === 'open' ? 'Talebi Kapat' : 'Tekrar Aç'}
                  </button>

                  <button
                    type="button"
                    disabled={busyId === rfq.id}
                    onClick={() => setDeleteTarget(rfq)}
                    aria-label="Talebi Sil"
                    title="Talebi Sil"
                    className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50 disabled:opacity-60"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Gelen Teklifler */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Gelen Teklifler ({rfq.rfq_offers.length})
                </h3>

                {rfq.rfq_offers.length === 0 ? (
                  <p className="rounded-xl bg-brand-bg border border-dashed border-slate-200 p-4 text-xs sm:text-sm text-slate-500">
                    Bu talebe henüz üretici teklifi gelmedi. İlgili atölyeler
                    talebinizi inceledikçe teklifler burada listelenir.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {rfq.rfq_offers.map((offer) => {
                      const totalPrice = offer.estimated_unit_price * rfq.quantity;
                      return (
                        <div
                          key={offer.id}
                          className="rounded-xl border border-slate-200 bg-brand-bg/70 p-4 space-y-3"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                {offer.company ? (
                                  <Link
                                    href={`/firma/${offer.company.slug}`}
                                    className="font-display text-sm sm:text-base font-bold text-brand-navy hover:text-brand-primary"
                                  >
                                    {offer.company.name}
                                  </Link>
                                ) : (
                                  <span className="font-bold text-brand-navy">
                                    Üretici Firma
                                  </span>
                                )}
                                {offer.company?.is_verified && (
                                  <span className="inline-flex items-center gap-0.5 rounded-full bg-[#0284C7] px-2 py-0.5 text-[10px] font-bold text-white">
                                    <BadgeCheck className="h-3 w-3" />
                                    Onaylı
                                  </span>
                                )}
                                <span
                                  className={
                                    offer.status === 'accepted'
                                      ? 'rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800'
                                      : offer.status === 'rejected'
                                      ? 'rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-700'
                                      : 'rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800'
                                  }
                                >
                                  {offer.status === 'accepted'
                                    ? 'Kabul Edildi'
                                    : offer.status === 'rejected'
                                    ? 'Reddedildi'
                                    : 'Değerlendirme Bekliyor'}
                                </span>
                              </div>
                              {offer.company?.district && (
                                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                                  <MapPin className="h-3 w-3 text-brand-primary" />
                                  {offer.company.district}, İstanbul
                                </p>
                              )}
                            </div>

                            <div className="grid grid-cols-3 sm:flex sm:items-center gap-2 sm:gap-4 rounded-xl bg-white sm:bg-transparent border border-slate-200/80 sm:border-0 p-2.5 sm:p-0 text-left sm:text-right">
                              <div className="min-w-0">
                                <p className="text-[10px] font-semibold uppercase text-slate-400">
                                  Birim Fiyat
                                </p>
                                <p className="font-display text-sm sm:text-base font-extrabold text-brand-corporate truncate">
                                  {formatTRY(offer.estimated_unit_price)}
                                </p>
                              </div>
                              <div className="min-w-0">
                                <p className="text-[10px] font-semibold uppercase text-slate-400">
                                  Toplam
                                </p>
                                <p className="font-display text-xs sm:text-sm font-bold text-brand-navy truncate">
                                  {formatTRY(totalPrice)}
                                </p>
                              </div>
                              <div className="min-w-0">
                                <p className="text-[10px] font-semibold uppercase text-slate-400">
                                  Termin
                                </p>
                                <p className="font-display text-xs sm:text-sm font-bold text-brand-navy truncate">
                                  {offer.estimated_days} Gün
                                </p>
                              </div>
                            </div>
                          </div>

                          <p className="rounded-lg bg-white border border-slate-200 p-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                            {offer.message}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {offer.company && (
                              <WhatsAppButton
                                companyId={offer.company.id}
                                companyName={offer.company.name}
                                phoneNumber={offer.company.whatsapp_number}
                                requestId={rfq.id}
                                customMessage={`Merhaba ${offer.company.name}, TopdanBul üzerindeki "${rfq.title}" talebime verdiğiniz ${formatTRY(offer.estimated_unit_price)} birim fiyatlı teklif hakkında görüşmek istiyorum.`}
                                label="WhatsApp ile Görüş"
                                size="sm"
                              />
                            )}

                            {offer.status === 'pending' && (
                              <>
                                <button
                                  type="button"
                                  disabled={busyId === offer.id}
                                  onClick={() => {
                                    setCloseOnAccept(true);
                                    setAcceptTarget({
                                      rfqId: rfq.id,
                                      rfqTitle: rfq.title,
                                      offerId: offer.id,
                                      companyName:
                                        offer.company?.name ?? 'Üretici Firma',
                                    });
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg bg-brand-primary px-3 py-2 text-xs font-semibold text-white hover:bg-brand-primary-hover disabled:opacity-60"
                                >
                                  {busyId === offer.id ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Check className="h-3.5 w-3.5" />
                                  )}
                                  Teklifi Kabul Et
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === offer.id}
                                  onClick={() =>
                                    handleOfferDecision(offer.id, 'rejected')
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                                >
                                  <X className="h-3.5 w-3.5" />
                                  Reddet
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>
      )}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Üretim Talebini Sil"
        description={`"${deleteTarget?.title ?? ''}" talebini ve buna bağlı gelen tüm teklifleri kalıcı olarak silmek istediğinize emin misiniz?`}
        confirmLabel="Evet, Kalıcı Olarak Sil"
        cancelLabel="Vazgeç"
        variant="danger"
        busy={Boolean(deleteTarget && busyId === deleteTarget.id)}
        onConfirm={() => void handleConfirmDeleteRfq()}
        onCancel={() => setDeleteTarget(null)}
      />

      {acceptTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
          onClick={() => setAcceptTarget(null)}
        >
          <div
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-base font-bold text-brand-navy">
              Teklifi Kabul Et
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              <strong>{acceptTarget.companyName}</strong> firmasının{' '}
              &ldquo;{acceptTarget.rfqTitle}&rdquo; talebinize verdiği teklifi
              onaylıyorsunuz. Üreticiye otomatik bilgilendirme e-postası
              gönderilecektir.
            </p>

            <label className="flex items-start gap-2.5 rounded-xl bg-slate-50 border border-slate-200 p-3 cursor-pointer text-xs text-slate-700">
              <input
                type="checkbox"
                checked={closeOnAccept}
                onChange={(e) => setCloseOnAccept(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary"
              />
              <span>
                Bu talebi yeni üretici tekliflerine otomatik olarak kapat
                (önerilir).
              </span>
            </label>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setAcceptTarget(null)}
                className="btn-secondary w-full sm:w-auto text-xs sm:text-sm"
              >
                Vazgeç
              </button>
              <button
                type="button"
                disabled={busyId === acceptTarget.offerId}
                onClick={() =>
                  void handleOfferDecision(
                    acceptTarget.offerId,
                    'accepted',
                    closeOnAccept
                  )
                }
                className="btn-primary w-full sm:w-auto text-xs sm:text-sm"
              >
                {busyId === acceptTarget.offerId && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Onayla ve Kabul Et
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
