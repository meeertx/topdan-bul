'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Calculator, CheckCircle2, Loader2, Send } from 'lucide-react';
import { toast } from 'sonner';
import { submitOfferAction } from '@/actions/rfq.actions';
import { submitOfferSchema, type SubmitOfferInput } from '@/lib/validations';
import { formatNumber, formatTRY } from '@/lib/utils';

export interface SupplierCompanyOption {
  id: string;
  name: string;
  district: string;
}

export interface SubmitOfferFormProps {
  requestId: string;
  requestQuantity: number;
  companies: SupplierCompanyOption[];
}

export function SubmitOfferForm({
  requestId,
  requestQuantity,
  companies,
}: SubmitOfferFormProps) {
  const router = useRouter();
  const [submittedOffer, setSubmittedOffer] = React.useState<{
    price: number;
    days: number;
  } | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SubmitOfferInput>({
    resolver: zodResolver(submitOfferSchema),
    defaultValues: {
      request_id: requestId,
      company_id: companies[0]?.id ?? '',
      estimated_days: 14,
      message: '',
    },
  });

  const unitPrice = watch('estimated_unit_price');
  const estimatedTotal =
    typeof unitPrice === 'number' && !Number.isNaN(unitPrice) && unitPrice > 0
      ? unitPrice * requestQuantity
      : null;

  async function onSubmit(data: SubmitOfferInput) {
    try {
      const res = await submitOfferAction(data);
      if (!res.success) {
        toast.error(res.message);
        return;
      }

      toast.success(res.message);
      setSubmittedOffer({
        price: data.estimated_unit_price,
        days: data.estimated_days,
      });
      router.refresh();
    } catch {
      toast.error('Teklif gönderilirken beklenmeyen bir hata oluştu.');
    }
  }

  if (submittedOffer) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 shadow-card space-y-3">
        <div className="flex items-center gap-2 text-emerald-800 font-display text-lg font-bold">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <span>Teklifiniz Başarıyla İletildi</span>
        </div>
        <p className="text-sm text-emerald-900/80">
          Marka sahibine <strong>{formatTRY(submittedOffer.price)}</strong> birim
          fiyat ve <strong>{submittedOffer.days} gün</strong> termin teklifiniz
          gönderildi.
        </p>
        <Link href="/panel/tekliflerim" className="btn-secondary w-full">
          Verdiğim Tekliflere Git
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit, () => {
        toast.error('Lütfen teklif formundaki zorunlu alanları doldurun.');
      })}
      className="rounded-2xl border border-blue-200 bg-white p-5 sm:p-6 shadow-card space-y-4"
      noValidate
    >
      <div>
        <h3 className="font-display text-lg font-bold text-brand-navy">
          Bu Talebe Teklif Gönder
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Teklifiniz marka sahibine anında e-posta ve panel bildirimi olarak
          iletilir.
        </p>
      </div>

      <input type="hidden" {...register('request_id')} />

      {companies.length > 1 ? (
        <div>
          <label htmlFor="offer-company" className="b2b-label">
            Teklif Veren Firma *
          </label>
          <select
            id="offer-company"
            {...register('company_id')}
            className="b2b-input"
          >
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.district})
              </option>
            ))}
          </select>
          {errors.company_id && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.company_id.message}
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-lg bg-brand-soft/70 border border-brand-soft-border px-3 py-2 text-xs font-semibold text-brand-corporate">
          Teklif veren firma: {companies[0]?.name} ({companies[0]?.district})
          <input type="hidden" {...register('company_id')} />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="offer-price" className="b2b-label">
            Birim Fiyat Teklifi (TL) *
          </label>
          <input
            id="offer-price"
            type="number"
            min={1}
            step="any"
            placeholder="Örn: 240"
            {...register('estimated_unit_price', { valueAsNumber: true })}
            className="b2b-input"
          />
          {errors.estimated_unit_price && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.estimated_unit_price.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="offer-days" className="b2b-label">
            Tahmini Teslim (Gün) *
          </label>
          <input
            id="offer-days"
            type="number"
            min={1}
            max={365}
            placeholder="Örn: 15"
            {...register('estimated_days', { valueAsNumber: true })}
            className="b2b-input"
          />
          {errors.estimated_days && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.estimated_days.message}
            </p>
          )}
        </div>
      </div>

      {estimatedTotal !== null && (
        <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
            <Calculator className="h-3.5 w-3.5 text-brand-primary" />
            Tahmini Toplam ({formatNumber(requestQuantity)} adet)
          </span>
          <span className="font-display text-sm font-extrabold text-brand-corporate">
            {formatTRY(estimatedTotal)}
          </span>
        </div>
      )}

      <div>
        <label htmlFor="offer-message" className="b2b-label">
          Teklif Notunuz & Koşullar *
        </label>
        <textarea
          id="offer-message"
          rows={4}
          placeholder="Örn: Kumaş, kesim, dikim ve paketleme dahildir. İlk numuneyi 4 gün içinde Merter atölyemizde hazırlayabiliriz..."
          {...register('message')}
          className="b2b-input"
        />
        {errors.message && (
          <p className="mt-1 text-xs font-medium text-red-600">
            {errors.message.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full py-3"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Teklif İletiliyor...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Teklifi Gönder
          </>
        )}
      </button>
    </form>
  );
}
