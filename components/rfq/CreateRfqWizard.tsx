'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Factory,
  Layers,
  Loader2,
  ShoppingBag,
} from 'lucide-react';
import { toast } from 'sonner';
import { ImageUploader } from '@/components/shared/ImageUploader';
import { createRfqAction } from '@/actions/rfq.actions';
import {
  DEADLINE_OPTIONS,
  MAIN_CATEGORIES,
  REQUEST_TYPES,
} from '@/lib/constants';
import { createRfqSchema, type CreateRfqInput } from '@/lib/validations';
import { cn, formatNumber, formatTRY } from '@/lib/utils';

const STEPS = [
  { id: 1, title: 'Talep Tipi & Kategori', shortTitle: 'Tip & Kat.' },
  { id: 2, title: 'Adet, Bütçe & Kumaş', shortTitle: 'Bütçe' },
  { id: 3, title: 'Detaylar & Referans Görsel', shortTitle: 'Detaylar' },
] as const;

export function CreateRfqWizard() {
  const router = useRouter();
  const [step, setStep] = React.useState<1 | 2 | 3>(1);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<CreateRfqInput>({
    resolver: zodResolver(createRfqSchema),
    defaultValues: {
      request_type: 'fason_uretim',
      main_category: MAIN_CATEGORIES[0].name,
      title: '',
      quantity: 200,
      target_unit_price: undefined,
      deadline_text: DEADLINE_OPTIONS[3],
      fabric_specs: '',
      description: '',
      reference_images: [],
    },
  });

  const watched = watch();

  async function handleNextStep() {
    if (step === 1) {
      const valid = await trigger(['request_type', 'main_category', 'title']);
      if (valid) setStep(2);
    } else if (step === 2) {
      const valid = await trigger([
        'quantity',
        'target_unit_price',
        'deadline_text',
        'fabric_specs',
      ]);
      if (valid) setStep(3);
    }
  }

  async function onSubmit(data: CreateRfqInput) {
    try {
      const res = await createRfqAction(data);
      if (!res.success) {
        toast.error(res.message);
        return;
      }

      toast.success(res.message);
      if (res.data?.requestId) {
        router.push(`/talepler/${res.data.requestId}`);
      } else {
        router.push('/panel/taleplerim');
      }
      router.refresh();
    } catch {
      toast.error('Talep oluşturulurken beklenmeyen bir hata oluştu.');
    }
  }

  function handleWizardFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (step < 3) {
      event.preventDefault();
      void handleNextStep();
      return;
    }
    void handleSubmit(onSubmit, () => {
      toast.error('Lütfen formdaki zorunlu alanları kontrol edin.');
    })(event);
  }

  const requestIconMap = {
    fason_uretim: Factory,
    hazir_toptan: ShoppingBag,
    kumas_tedarik: Layers,
  } as const;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-card">
      {/* Soft Adım Göstergesi */}
      <div className="mb-8">
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100/80 p-1.5">
          {STEPS.map((s) => {
            const isActive = step === s.id;
            const isCompleted = step > s.id;
            return (
              <button
                key={s.id}
                type="button"
                disabled={!isCompleted}
                onClick={() => isCompleted && setStep(s.id)}
                className={cn(
                  'rounded-xl px-2 sm:px-3 py-2 sm:py-2.5 text-center sm:text-left transition-all duration-200',
                  isActive
                    ? 'bg-white shadow-sm'
                    : isCompleted
                    ? 'bg-emerald-50/70 hover:bg-emerald-50 cursor-pointer'
                    : 'bg-transparent cursor-default'
                )}
              >
                <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
                  <span
                    className={cn(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                      isActive
                        ? 'bg-brand-primary text-white'
                        : isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200/90 text-slate-500'
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      s.id
                    )}
                  </span>
                  <span
                    className={cn(
                      'text-[11px] sm:text-xs font-semibold truncate max-w-full',
                      isActive
                        ? 'text-brand-navy font-bold'
                        : isCompleted
                        ? 'text-emerald-800'
                        : 'text-slate-500'
                    )}
                  >
                    <span className="sm:hidden">{s.shortTitle}</span>
                    <span className="hidden sm:inline">{s.title}</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleWizardFormSubmit} className="space-y-6" noValidate>
        {/* ================= ADIM 1 ================= */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-2.5">
              <label className="b2b-label">1. Ne Tür Bir İhtiyacınız Var? *</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 rounded-2xl bg-slate-100/90 p-1.5">
                {REQUEST_TYPES.map((rt) => {
                  const Icon = requestIconMap[rt.value];
                  const active = watched.request_type === rt.value;
                  return (
                    <button
                      key={rt.value}
                      type="button"
                      onClick={() =>
                        setValue('request_type', rt.value, {
                          shouldValidate: true,
                        })
                      }
                      className={cn(
                        'flex items-center gap-2.5 rounded-xl px-3.5 py-3 text-left transition-all duration-200',
                        active
                          ? 'bg-white text-brand-navy shadow-sm'
                          : 'text-slate-500 hover:text-slate-800'
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
                          active
                            ? 'bg-blue-50 text-brand-primary'
                            : 'bg-transparent text-slate-400'
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="font-display text-xs sm:text-sm font-bold leading-tight">
                        {rt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="rounded-xl bg-slate-50/90 px-3.5 py-2 text-xs text-slate-500">
                {
                  REQUEST_TYPES.find((r) => r.value === watched.request_type)
                    ?.description
                }
              </p>
              {errors.request_type && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.request_type.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="rfq-category" className="b2b-label">
                2. Ürün / Üretim Kategorisi *
              </label>
              <select
                id="rfq-category"
                {...register('main_category')}
                className="b2b-input"
              >
                {MAIN_CATEGORIES.map((cat) => (
                  <option key={cat.slug} value={cat.name}>
                    {cat.name} — {cat.description}
                  </option>
                ))}
              </select>
              {errors.main_category && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.main_category.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="rfq-title" className="b2b-label">
                3. Talep Başlığı *
              </label>
              <input
                id="rfq-title"
                type="text"
                placeholder="Örn: 300 Adet 320gr Heavyweight Oversize T-Shirt Fason Üretimi"
                {...register('title')}
                className="b2b-input"
              />
              <p className="mt-1 text-xs text-slate-500">
                Adet, ürün tipi ve önemli kumaş özelliğini başlığa eklemek doğru
                üreticilerden daha net ve hızlı teklif almanızı sağlar.
              </p>
              {errors.title && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.title.message}
                </p>
              )}
            </div>
          </div>
        )}

        {/* ================= ADIM 2 ================= */}
        {step === 2 && (
          <div className="space-y-5 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="rfq-quantity" className="b2b-label">
                  Toplam Adet / Kg Miktarı *
                </label>
                <input
                  id="rfq-quantity"
                  type="number"
                  min={10}
                  step={10}
                  {...register('quantity', { valueAsNumber: true })}
                  className="b2b-input"
                />
                {errors.quantity && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.quantity.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="rfq-price" className="b2b-label">
                  Hedef Birim Fiyat (TL — Opsiyonel)
                </label>
                <input
                  id="rfq-price"
                  type="number"
                  min={1}
                  placeholder="Örn: 280"
                  {...register('target_unit_price', {
                    setValueAs: (v: string) =>
                      v === '' || v === null || v === undefined
                        ? null
                        : Number(v),
                  })}
                  className="b2b-input"
                />
                {errors.target_unit_price && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.target_unit_price.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="rfq-deadline" className="b2b-label">
                Hedef Termin / Teslimat Süresi *
              </label>
              <select
                id="rfq-deadline"
                {...register('deadline_text')}
                className="b2b-input"
              >
                {DEADLINE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {errors.deadline_text && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.deadline_text.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="rfq-fabric" className="b2b-label">
                Kumaş & Teknik Özellikler *
              </label>
              <textarea
                id="rfq-fabric"
                rows={3}
                placeholder="Örn: 20/1 %100 Pamuk Compact Penye 300 GSM, 3cm kalın ribana, enzim yıkamalı..."
                {...register('fabric_specs')}
                className="b2b-input"
              />
              {errors.fabric_specs && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.fabric_specs.message}
                </p>
              )}
            </div>
          </div>
        )}

        {/* ================= ADIM 3 ================= */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <label htmlFor="rfq-description" className="b2b-label">
                Detaylı Üretim / Tedarik Açıklaması *
              </label>
              <textarea
                id="rfq-description"
                rows={5}
                placeholder="Renk dağılımı, beden serisi (S-M-L-XL), baskı/nakış detayı, kalıp durumu (hazır mı, atölyeden mi istenecek?) ve paketleme beklentilerinizi yazın..."
                {...register('description')}
                className="b2b-input"
              />
              {errors.description && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.description.message}
                </p>
              )}
            </div>

            <ImageUploader
              bucket="rfq-images"
              folder="requests"
              value={watched.reference_images ?? []}
              onChange={(urls) =>
                setValue('reference_images', urls, { shouldValidate: true })
              }
              maxFiles={6}
              label="Referans / Model Görselleri (Opsiyonel)"
              helperText="Tech-pack, numune fotoğrafı veya örnek kesim görselleri yükleyebilirsiniz (Maks. 6 görsel)."
            />

            {/* Yayın Öncesi Kısa Özet */}
            <div className="rounded-xl border border-brand-soft-border bg-brand-soft/60 p-4 text-xs sm:text-sm space-y-1.5">
              <p className="font-display font-bold text-brand-corporate flex items-center gap-1.5">
                <ClipboardCheck className="h-4 w-4 text-brand-primary" />
                Talep Özeti
              </p>
              <p className="text-slate-700">
                <strong>Başlık:</strong> {watched.title || '-'}
              </p>
              <p className="text-slate-700">
                <strong>Kategori & Miktar:</strong> {watched.main_category} •{' '}
                {formatNumber(watched.quantity)} Adet/Kg
              </p>
              <p className="text-slate-700">
                <strong>Hedef Fiyat & Termin:</strong>{' '}
                {formatTRY(watched.target_unit_price)} • {watched.deadline_text}
              </p>
            </div>
          </div>
        )}

        {/* Navigasyon Butonları */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev === 3 ? 2 : 1))}
              className="btn-secondary"
            >
              <ArrowLeft className="h-4 w-4" />
              Geri
            </button>
          ) : (
            <span />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="btn-primary px-6"
            >
              Devam Et
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex-1 sm:flex-initial px-4 sm:px-6 py-3 text-xs sm:text-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Talep Yayınlanıyor...
                </>
              ) : (
                <>
                  Talebi Yayınla ve Teklif Topla
                  <CheckCircle2 className="h-4 w-4" />
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
