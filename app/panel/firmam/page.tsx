'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useForm, type FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  Loader2,
  LocateFixed,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  createClient,
  isBrowserSupabaseConfigured,
} from '@/lib/supabase/client';
import { MOCK_COMPANIES } from '@/lib/mock-data';
import { ImageUploader } from '@/components/shared/ImageUploader';
import {
  updateCompanyGalleryAction,
  upsertCompanyAction,
} from '@/actions/company.actions';
import {
  COMPANY_TYPES,
  COMPANY_TYPE_LABEL_MAP,
  FABRIC_TYPES,
  ISTANBUL_DISTRICTS,
  MAIN_CATEGORIES,
} from '@/lib/constants';
import { companyFormSchema, type CompanyFormInput } from '@/lib/validations';
import { cn, formatNumber, getDistrictDefaultCoords } from '@/lib/utils';
import type { CompanyWithSpecialties } from '@/types/database';

type EditorTab = 'genel' | 'iletisim' | 'uzmanlik' | 'galeri';

const TABS: ReadonlyArray<{
  id: EditorTab;
  label: string;
  shortDesc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'genel',
    label: 'Genel Bilgiler',
    shortDesc: 'Ad, firma tipi, MOQ ve termin',
    icon: Building2,
  },
  {
    id: 'iletisim',
    label: 'İletişim & Adres',
    shortDesc: 'WhatsApp, semt ve konum',
    icon: Phone,
  },
  {
    id: 'uzmanlik',
    label: 'Ne Üretiyorsunuz?',
    shortDesc: 'Kategoriler ve kumaşlar',
    icon: Layers,
  },
  {
    id: 'galeri',
    label: 'Vitrin Fotoğrafları',
    shortDesc: 'Kapak ve örnek işler',
    icon: ImageIcon,
  },
];

export default function FirmamPage() {
  const [loading, setLoading] = React.useState(() =>
    isBrowserSupabaseConfigured()
  );
  const [activeTab, setActiveTab] = React.useState<EditorTab>('genel');
  const [locating, setLocating] = React.useState(false);
  const [existingCompanyId, setExistingCompanyId] = React.useState<
    string | undefined
  >(undefined);
  const [existingSlug, setExistingSlug] = React.useState<string | null>(null);
  const [isVerified, setIsVerified] = React.useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CompanyFormInput>({
    resolver: zodResolver(companyFormSchema),
    defaultValues: {
      name: '',
      company_type: 'fason_atolye',
      description: '',
      min_order_qty: 50,
      monthly_capacity: 5000,
      lead_time_days: 14,
      district: 'Merter',
      neighborhood: '',
      full_address: '',
      latitude: 41.0082,
      longitude: 28.8852,
      whatsapp_number: '',
      phone_number: '',
      instagram_handle: '',
      cover_image_url: '',
      gallery_urls: [],
      specialties: [
        {
          main_category: MAIN_CATEGORIES[0].name,
          sub_tags: [],
          fabric_types: [],
        },
      ],
    },
  });

  const watched = watch();
  const specialties = watched.specialties ?? [];
  const galleryUrls = watched.gallery_urls ?? [];
  const coverImageUrl = watched.cover_image_url ?? '';

  React.useEffect(() => {
    if (!isBrowserSupabaseConfigured()) {
      const mockCompany = MOCK_COMPANIES[0];
      setExistingCompanyId(mockCompany.id);
      setExistingSlug(mockCompany.slug);
      setIsVerified(mockCompany.is_verified);
      reset({
        name: mockCompany.name,
        company_type: mockCompany.company_type,
        description: mockCompany.description ?? '',
        min_order_qty: mockCompany.min_order_qty,
        monthly_capacity: mockCompany.monthly_capacity ?? undefined,
        lead_time_days: mockCompany.lead_time_days,
        district: mockCompany.district,
        neighborhood: mockCompany.neighborhood ?? '',
        full_address: mockCompany.full_address ?? '',
        latitude: mockCompany.latitude ?? undefined,
        longitude: mockCompany.longitude ?? undefined,
        whatsapp_number: mockCompany.whatsapp_number,
        phone_number: mockCompany.phone_number ?? '',
        instagram_handle: mockCompany.instagram_handle ?? '',
        cover_image_url: mockCompany.cover_image_url ?? '',
        gallery_urls: Array.from(
          new Set(
            [mockCompany.cover_image_url, ...(mockCompany.gallery_urls ?? [])].filter(
              (url): url is string => Boolean(url)
            )
          )
        ),
        specialties: mockCompany.company_specialties.map((s) => ({
          main_category: s.main_category,
          sub_tags: s.sub_tags,
          fabric_types: s.fabric_types,
        })),
      });
      setLoading(false);
      return;
    }

    let mounted = true;
    async function loadMyCompany() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user || !mounted) {
          setLoading(false);
          return;
        }

        const { data } = await supabase
          .from('companies')
          .select('*, company_specialties(*)')
          .eq('owner_id', user.id)
          .limit(1)
          .maybeSingle();

        const company = data as CompanyWithSpecialties | null;
        if (company && mounted) {
          setExistingCompanyId(company.id);
          setExistingSlug(company.slug);
          setIsVerified(company.is_verified);
          reset({
            name: company.name,
            company_type: company.company_type,
            description: company.description ?? '',
            min_order_qty: company.min_order_qty,
            monthly_capacity: company.monthly_capacity ?? undefined,
            lead_time_days: company.lead_time_days,
            district: company.district,
            neighborhood: company.neighborhood ?? '',
            full_address: company.full_address ?? '',
            latitude: company.latitude ?? undefined,
            longitude: company.longitude ?? undefined,
            whatsapp_number: company.whatsapp_number,
            phone_number: company.phone_number ?? '',
            instagram_handle: company.instagram_handle ?? '',
            cover_image_url: company.cover_image_url ?? '',
            gallery_urls: Array.from(
              new Set(
                [company.cover_image_url, ...(company.gallery_urls ?? [])].filter(
                  (url): url is string => Boolean(url)
                )
              )
            ),
            specialties:
              company.company_specialties.length > 0
                ? company.company_specialties.map((s) => ({
                    main_category: s.main_category,
                    sub_tags: s.sub_tags ?? [],
                    fabric_types: s.fabric_types ?? [],
                  }))
                : [
                    {
                      main_category: MAIN_CATEGORIES[0].name,
                      sub_tags: [],
                      fabric_types: [],
                    },
                  ],
          });
        }
      } catch (err) {
        console.error('[FirmamPage] Yükleme hatası:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void loadMyCompany();
    return () => {
      mounted = false;
    };
  }, [reset]);

  function handleDistrictSelect(districtName: string) {
    setValue('district', districtName, { shouldValidate: true });
    const coords = getDistrictDefaultCoords(districtName);
    setValue('latitude', coords.lat);
    setValue('longitude', coords.lng);
  }

  function handleCaptureGps() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      toast.error('Cihazınız konum servisini desteklemiyor.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setValue('latitude', Number(pos.coords.latitude.toFixed(6)));
        setValue('longitude', Number(pos.coords.longitude.toFixed(6)));
        toast.success('Dükkânınızın harita konumu otomatik olarak alındı.');
        setLocating(false);
      },
      () => {
        toast.info(
          'Konum izni verilmedi; seçili semtin merkez konumu haritada kullanılacak.'
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function addSpecialtyBlock() {
    const used = new Set(specialties.map((s) => s.main_category));
    const nextCat =
      MAIN_CATEGORIES.find((c) => !used.has(c.name))?.name ??
      MAIN_CATEGORIES[0].name;

    setValue(
      'specialties',
      [...specialties, { main_category: nextCat, sub_tags: [], fabric_types: [] }],
      { shouldValidate: true }
    );
  }

  function removeSpecialtyBlock(index: number) {
    if (specialties.length <= 1) {
      toast.info('En az bir üretim kategorisi seçili olmalıdır.');
      return;
    }
    setValue(
      'specialties',
      specialties.filter((_, i) => i !== index),
      { shouldValidate: true }
    );
  }

  function toggleSpecialtyTag(
    specIndex: number,
    field: 'sub_tags' | 'fabric_types',
    tag: string
  ) {
    const updated = specialties.map((item, idx) => {
      if (idx !== specIndex) return item;
      const current = item[field];
      const next = current.includes(tag)
        ? current.filter((t) => t !== tag)
        : [...current, tag];
      return { ...item, [field]: next };
    });
    setValue('specialties', updated, { shouldValidate: true });
  }

  function handleInvalid(formErrors: FieldErrors<CompanyFormInput>) {
    if (
      formErrors.name ||
      formErrors.company_type ||
      formErrors.description ||
      formErrors.min_order_qty ||
      formErrors.lead_time_days ||
      formErrors.monthly_capacity
    ) {
      setActiveTab('genel');
      toast.error('Lütfen "Genel Bilgiler" sekmesindeki zorunlu alanları doldurun.');
      return;
    }
    if (
      formErrors.whatsapp_number ||
      formErrors.phone_number ||
      formErrors.district
    ) {
      setActiveTab('iletisim');
      toast.error('Lütfen "İletişim & Adres" sekmesindeki zorunlu alanları doldurun.');
      return;
    }
    if (formErrors.specialties) {
      setActiveTab('uzmanlik');
      toast.error('Lütfen en az bir üretim kategorisi seçin.');
      return;
    }
    toast.error('Lütfen formdaki zorunlu alanları kontrol edin.');
  }

  async function onSubmit(data: CompanyFormInput) {
    if (!isBrowserSupabaseConfigured()) {
      toast.success('Vitrin değişiklikleriniz önizlemede güncellendi!');
      return;
    }
    try {
      const res = await upsertCompanyAction(data, existingCompanyId);
      if (!res.success) {
        toast.error(res.message);
        return;
      }

      toast.success(res.message);
      if (res.data) {
        setExistingCompanyId(res.data.companyId);
        setExistingSlug(res.data.slug);
      }
    } catch {
      toast.error('Firma vitrini kaydedilirken beklenmeyen bir hata oluştu.');
    }
  }

  // Profil doluluk hesabı (müşteri sunumlarında anlaşılır ilerleme göstergesi)
  const checklist = [
    { label: 'Firma adı ve tanıtım', done: (watched.name?.trim().length ?? 0) >= 2 && (watched.description?.trim().length ?? 0) >= 20 },
    { label: 'WhatsApp numarası', done: (watched.whatsapp_number?.replace(/\D/g, '').length ?? 0) >= 10 },
    { label: 'Ürün & kumaş etiketleri', done: specialties.some((s) => s.sub_tags.length > 0 || s.fabric_types.length > 0) },
    { label: 'Vitrin fotoğrafı', done: galleryUrls.length > 0 || Boolean(coverImageUrl) },
  ];
  const completenessPercent = Math.round(
    (checklist.filter((c) => c.done).length / checklist.length) * 100
  );

  const previewImage = coverImageUrl || galleryUrls[0] || null;
  const previewTags = Array.from(
    new Set(
      specialties.flatMap((s) =>
        s.sub_tags.length > 0 ? s.sub_tags : [s.main_category]
      )
    )
  ).slice(0, 3);

  if (loading) {
    return (
      <div className="flex min-h-[360px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <Loader2 className="h-7 w-7 animate-spin text-brand-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Üst Başlık & Profil Doluluk Çubuğu */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-brand-navy">
              Mağaza &amp; Atölye Vitrinim
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Alıcı markaların TopdanBul üzerinde göreceği dükkân vitrininizi 4
              basit adımda yönetin.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {existingSlug && (
              <Link
                href={`/firma/${existingSlug}`}
                className="btn-secondary text-xs sm:text-sm"
              >
                <ExternalLink className="h-4 w-4 text-brand-primary" />
                Canlı Vitrini Gör
              </Link>
            )}
          </div>
        </div>

        {/* Profil Hazırlık Çubuğu */}
        <div className="mt-5 rounded-xl bg-brand-bg border border-slate-200/80 p-3.5">
          <div className="flex items-center justify-between text-xs font-bold mb-2">
            <span className="text-brand-navy">Vitrin Hazırlık Durumu</span>
            <span className="text-brand-primary">%{completenessPercent}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-brand-primary transition-all duration-300"
              style={{ width: `${completenessPercent}%` }}
            />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1">
            {checklist.map((item) => (
              <span
                key={item.label}
                className={cn(
                  'inline-flex items-center gap-1 text-[11px] font-semibold',
                  item.done ? 'text-emerald-700' : 'text-slate-400'
                )}
              >
                <CheckCircle2
                  className={cn(
                    'h-3.5 w-3.5',
                    item.done ? 'text-emerald-600' : 'text-slate-300'
                  )}
                />
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Ana 2 Sütun: Sol Sekmeli Editör + Sağ Canlı Vitrin Önizleme */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        <div className="xl:col-span-8 space-y-5">
          {/* 4 Sekmeli Soft Navigasyon */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-2xl bg-slate-100/80 p-1.5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex items-center gap-2 rounded-xl px-3 py-2.5 text-left transition-all duration-200',
                    isActive
                      ? 'bg-white text-brand-navy shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors',
                      isActive
                        ? 'bg-blue-50 text-brand-primary'
                        : 'bg-transparent text-slate-400'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-bold truncate">
                      {tab.label}
                    </span>
                    <span className="hidden sm:block text-[10px] text-slate-400 truncate">
                      {tab.shortDesc}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <form
            onSubmit={handleSubmit(onSubmit, handleInvalid)}
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card space-y-6"
            noValidate
          >
            {/* ==================== SEKME 1: GENEL BİLGİLER ==================== */}
            <div className={cn('space-y-5', activeTab !== 'genel' && 'hidden')}>
              <div>
                <h2 className="font-display text-base font-bold text-brand-navy">
                  Genel Firma &amp; Kapasite Bilgileri
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Müşterilerin ilk bakışta göreceği temel bilgiler.
                </p>
              </div>

              <div>
                <label htmlFor="comp-name" className="b2b-label">
                  Firma / Atölye Adı *
                </label>
                <input
                  id="comp-name"
                  type="text"
                  placeholder="Örn: Karahan Penye & Streetwear Fason Atölyesi"
                  {...register('name')}
                  className="b2b-input"
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-2.5">
                <label className="b2b-label">Ne Tür Bir İşletmesiniz? *</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-2xl bg-slate-100/90 p-1.5">
                  {COMPANY_TYPES.map((type) => {
                    const active = watched.company_type === type.value;
                    return (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() =>
                          setValue('company_type', type.value, {
                            shouldValidate: true,
                          })
                        }
                        className={cn(
                          'rounded-xl px-3 py-2.5 text-center text-xs font-semibold transition-all duration-200',
                          active
                            ? 'bg-white text-brand-primary shadow-sm font-bold'
                            : 'text-slate-500 hover:text-slate-800'
                        )}
                      >
                        {type.shortLabel}
                      </button>
                    );
                  })}
                </div>
                <p className="rounded-xl bg-slate-50/90 px-3.5 py-2 text-xs text-slate-500">
                  {
                    COMPANY_TYPES.find((t) => t.value === watched.company_type)
                      ?.description
                  }
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="comp-moq" className="b2b-label">
                    En Az Kaç Adet? (MOQ) *
                  </label>
                  <input
                    id="comp-moq"
                    type="number"
                    min={1}
                    {...register('min_order_qty', { valueAsNumber: true })}
                    className="b2b-input"
                  />
                  {errors.min_order_qty && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.min_order_qty.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="comp-lead" className="b2b-label">
                    Ortalama Teslim (Gün) *
                  </label>
                  <input
                    id="comp-lead"
                    type="number"
                    min={1}
                    {...register('lead_time_days', { valueAsNumber: true })}
                    className="b2b-input"
                  />
                  {errors.lead_time_days && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.lead_time_days.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="comp-cap" className="b2b-label">
                    Aylık Kapasite (Opsiyonel)
                  </label>
                  <input
                    id="comp-cap"
                    type="number"
                    min={0}
                    placeholder="Örn: 10000"
                    {...register('monthly_capacity', {
                      setValueAs: (v: string) =>
                        v === '' || v === null || v === undefined
                          ? null
                          : Number(v),
                    })}
                    className="b2b-input"
                  />
                  {errors.monthly_capacity && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.monthly_capacity.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="comp-desc" className="b2b-label">
                  Kısa Firma Tanıtımı *
                </label>
                <textarea
                  id="comp-desc"
                  rows={4}
                  placeholder="Hangi ürünleri dikiyorsunuz/satıyorsunuz? Kalıp, numune, yıkama veya etiket desteğiniz var mı?"
                  {...register('description')}
                  className="b2b-input"
                />
                {errors.description && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.description.message}
                  </p>
                )}
              </div>
            </div>

            {/* ==================== SEKME 2: İLETİŞİM & ADRES ==================== */}
            <div className={cn('space-y-5', activeTab !== 'iletisim' && 'hidden')}>
              <div>
                <h2 className="font-display text-base font-bold text-brand-navy">
                  İletişim &amp; Dükkân Adresi
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Markalar size bu WhatsApp hattından aracısız doğrudan ulaşır.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="comp-wa" className="b2b-label">
                    WhatsApp Hattı *
                  </label>
                  <input
                    id="comp-wa"
                    type="tel"
                    placeholder="0532 123 45 67"
                    {...register('whatsapp_number')}
                    className="b2b-input"
                  />
                  {errors.whatsapp_number && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.whatsapp_number.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="comp-phone" className="b2b-label">
                    Sabit Telefon (Opsiyonel)
                  </label>
                  <input
                    id="comp-phone"
                    type="tel"
                    placeholder="0212 637 00 00"
                    {...register('phone_number')}
                    className="b2b-input"
                  />
                  {errors.phone_number && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.phone_number.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="comp-ig" className="b2b-label">
                  Instagram Hesabı (Opsiyonel)
                </label>
                <input
                  id="comp-ig"
                  type="text"
                  placeholder="@karahanpenye"
                  {...register('instagram_handle')}
                  className="b2b-input"
                />
              </div>

              {/* Semt Seçimi (Tek Dokunuş) */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label className="b2b-label mb-0">Tekstil Bölgesi / Semt *</label>
                  <button
                    type="button"
                    disabled={locating}
                    onClick={handleCaptureGps}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-brand-soft border border-brand-soft-border px-3 py-1 text-xs font-bold text-brand-corporate hover:bg-blue-100 disabled:opacity-60"
                  >
                    {locating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <LocateFixed className="h-3.5 w-3.5 text-brand-primary" />
                    )}
                    Harita Konumumu GPS ile Al
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {ISTANBUL_DISTRICTS.map((dist) => {
                    const active = watched.district === dist.name;
                    return (
                      <button
                        key={dist.name}
                        type="button"
                        onClick={() => handleDistrictSelect(dist.name)}
                        className={cn(
                          'rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors',
                          active
                            ? 'border-brand-primary bg-brand-primary text-white'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300'
                        )}
                      >
                        {dist.name}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Merter haritası için {watched.district} konumu otomatik ayarlandı.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="comp-neighborhood" className="b2b-label">
                    Mahalle
                  </label>
                  <input
                    id="comp-neighborhood"
                    type="text"
                    placeholder="Örn: Mehmet Nesih Özmen Mah."
                    {...register('neighborhood')}
                    className="b2b-input"
                  />
                </div>

                <div>
                  <label htmlFor="comp-address" className="b2b-label">
                    Sokak / Bina / Kat
                  </label>
                  <input
                    id="comp-address"
                    type="text"
                    placeholder="Nadide Sok. No:14 Kat:3"
                    {...register('full_address')}
                    className="b2b-input"
                  />
                </div>
              </div>
            </div>

            {/* ==================== SEKME 3: UZMANLIK & KUMAŞLAR ==================== */}
            <div className={cn('space-y-5', activeTab !== 'uzmanlik' && 'hidden')}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-brand-navy">
                    Ürün Gruplarınız &amp; Çalıştığınız Kumaşlar
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Bu etiketler sayesinde ilgili üretim talepleri size otomatik
                    bildirilir.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addSpecialtyBlock}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-brand-soft border border-brand-soft-border px-3 py-1.5 text-xs font-bold text-brand-corporate hover:bg-blue-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Kategori Ekle
                </button>
              </div>

              <div className="space-y-4">
                {specialties.map((spec, idx) => {
                  const categoryObj = MAIN_CATEGORIES.find(
                    (c) => c.name === spec.main_category
                  );
                  return (
                    <div
                      key={`${spec.main_category}-${idx}`}
                      className="rounded-xl border border-slate-200 bg-brand-bg p-4 space-y-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <select
                          value={spec.main_category}
                          onChange={(e) => {
                            const updated = specialties.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    main_category: e.target.value,
                                    sub_tags: [],
                                  }
                                : item
                            );
                            setValue('specialties', updated, {
                              shouldValidate: true,
                            });
                          }}
                          className="b2b-input min-w-0 flex-1 sm:max-w-sm"
                        >
                          {MAIN_CATEGORIES.map((c) => (
                            <option key={c.slug} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>

                        {specialties.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSpecialtyBlock(idx)}
                            className="shrink-0 rounded-lg p-2 text-red-600 hover:bg-red-50"
                            aria-label="Kategoriyi kaldır"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      {categoryObj && (
                        <div>
                          <p className="text-xs font-semibold text-slate-600 mb-2">
                            Ürettiğiniz / Sattığınız Ürünler:
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {categoryObj.subTags.map((tag) => {
                              const active = spec.sub_tags.includes(tag);
                              return (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() =>
                                    toggleSpecialtyTag(idx, 'sub_tags', tag)
                                  }
                                  className={cn(
                                    'rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                                    active
                                      ? 'border-brand-primary bg-brand-primary text-white'
                                      : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300'
                                  )}
                                >
                                  {tag}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div>
                        <p className="text-xs font-semibold text-slate-600 mb-2">
                          Çalıştığınız Kumaşlar (Opsiyonel):
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {FABRIC_TYPES.map((fabric) => {
                            const active = spec.fabric_types.includes(fabric);
                            return (
                              <button
                                key={fabric}
                                type="button"
                                onClick={() =>
                                  toggleSpecialtyTag(idx, 'fabric_types', fabric)
                                }
                                className={cn(
                                  'rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors',
                                  active
                                    ? 'border-brand-corporate bg-brand-corporate text-white'
                                    : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300'
                                )}
                              >
                                {fabric}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ==================== SEKME 4: VİTRİN FOTOĞRAFLARI ==================== */}
            <div className={cn('space-y-4', activeTab !== 'galeri' && 'hidden')}>
              <div>
                <h2 className="font-display text-base font-bold text-brand-navy">
                  Atölye &amp; Örnek Ürün Fotoğrafları
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Atölye, makine parkuru ve örnek iş fotoğrafları alıcı
                  markaların güvenini ve iletişim kurma oranını artırır.
                </p>
              </div>

              <ImageUploader
                bucket="company-images"
                folder="companies"
                value={galleryUrls}
                onChange={(urls) => {
                  setValue('gallery_urls', urls);
                  const nextCover =
                    coverImageUrl && urls.includes(coverImageUrl)
                      ? coverImageUrl
                      : urls[0] ?? null;
                  setValue('cover_image_url', nextCover ?? '');
                  if (existingCompanyId) {
                    void updateCompanyGalleryAction({
                      companyId: existingCompanyId,
                      coverImageUrl: nextCover,
                      galleryUrls: urls,
                    });
                  }
                }}
                coverUrl={coverImageUrl || null}
                onCoverChange={(url) => {
                  setValue('cover_image_url', url ?? '');
                  if (existingCompanyId) {
                    void updateCompanyGalleryAction({
                      companyId: existingCompanyId,
                      coverImageUrl: url,
                      galleryUrls,
                    });
                  }
                }}
                maxFiles={12}
                label="Vitrin ve Örnek Üretim Görselleri"
                helperText="İlk yüklediğiniz veya yıldızladığınız görsel sağdaki vitrin kapağınız olur."
              />
            </div>

            {/* Alt Aksiyon Barı */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2">
                {activeTab !== 'genel' && (
                  <button
                    type="button"
                    onClick={() => {
                      const order: EditorTab[] = [
                        'genel',
                        'iletisim',
                        'uzmanlik',
                        'galeri',
                      ];
                      const prev = order[order.indexOf(activeTab) - 1];
                      if (prev) setActiveTab(prev);
                    }}
                    className="btn-secondary text-xs"
                  >
                    Önceki Adım
                  </button>
                )}
                {activeTab !== 'galeri' && (
                  <button
                    type="button"
                    onClick={() => {
                      const order: EditorTab[] = [
                        'genel',
                        'iletisim',
                        'uzmanlik',
                        'galeri',
                      ];
                      const next = order[order.indexOf(activeTab) + 1];
                      if (next) setActiveTab(next);
                    }}
                    className="btn-secondary text-xs"
                  >
                    Sonraki Adım
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full sm:w-auto px-6 py-2.5 text-sm"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Kaydediliyor...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    {existingCompanyId ? 'Vitrini Güncelle' : 'Vitrini Yayınla'}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* SAĞ SÜTUN: CANLI MÜŞTERİ VİTRİN ÖNİZLEME KARTI */}
        <aside className="xl:col-span-4 xl:sticky xl:top-20 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Canlı Vitrin Önizlemesi
            </span>
            <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-bold text-brand-corporate">
              Müşteri Görünümü
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
            <div className="relative aspect-[16/10] w-full bg-slate-100">
              {previewImage ? (
                <Image
                  src={previewImage}
                  alt={watched.name || 'Vitrin önizleme'}
                  fill
                  sizes="400px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-brand-soft to-blue-100/70 text-brand-corporate">
                  <Building2 className="h-10 w-10 opacity-60" />
                  <span className="mt-1.5 text-xs font-semibold opacity-75">
                    Fotoğraf eklediğinizde burada görünür
                  </span>
                </div>
              )}

              {isVerified && (
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#0284C7] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Onaylı
                </span>
              )}

              <span className="absolute bottom-3 left-3 rounded-lg border border-blue-100 bg-white/95 px-2.5 py-1 text-[11px] font-bold text-brand-corporate shadow-sm">
                {COMPANY_TYPE_LABEL_MAP[watched.company_type]}
              </span>
            </div>

            <div className="p-4 space-y-3">
              <div className="flex items-center gap-1 text-xs font-semibold text-brand-corporate min-w-0">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-primary" />
                <span className="truncate">
                  {watched.district}
                  {watched.neighborhood ? `, ${watched.neighborhood}` : ''}
                </span>
              </div>

              <h3 className="font-display text-base font-bold text-brand-navy leading-snug">
                {watched.name?.trim() || 'Firma / Atölye Adınız'}
              </h3>

              <p className="text-xs text-slate-500 line-clamp-2">
                {watched.description?.trim() ||
                  'Kısa firma tanıtımınız burada alıcı markalara gösterilecek.'}
              </p>

              <div className="grid grid-cols-2 gap-2 rounded-xl bg-brand-bg border border-slate-100 p-2.5">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-brand-primary shrink-0" />
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Min. Sipariş
                    </p>
                    <p className="text-xs font-bold text-brand-navy">
                      {formatNumber(watched.min_order_qty || 50)} Adet
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-brand-primary shrink-0" />
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Termin
                    </p>
                    <p className="text-xs font-bold text-brand-navy">
                      {watched.lead_time_days || 14} Gün
                    </p>
                  </div>
                </div>
              </div>

              {previewTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {previewTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-brand-soft border border-brand-soft-border px-2 py-0.5 text-[11px] font-semibold text-brand-corporate"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-1 flex items-center gap-2">
                <div className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#16A34A] px-3 py-2 text-xs font-semibold text-white">
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </div>
                <div className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-brand-navy">
                  İncele
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
