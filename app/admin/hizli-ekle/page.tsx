'use client';

import * as React from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  BadgeCheck,
  ClipboardList,
  ExternalLink,
  Loader2,
  LocateFixed,
  Lock,
  Pencil,
  ShieldCheck,
  Star,
  Trash2,
  Unlock,
  X,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  createClient,
  isBrowserSupabaseConfigured,
} from '@/lib/supabase/client';
import { ImageUploader } from '@/components/shared/ImageUploader';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import {
  deleteCompanyAdminAction,
  deleteRfqAdminAction,
  quickCreateCompanyAction,
  quickUpdateCompanyAction,
  toggleCompanyFeaturedAction,
  toggleCompanyVerifiedAction,
  toggleRfqStatusAdminAction,
} from '@/actions/admin.actions';
import {
  COMPANY_TYPES,
  COMPANY_TYPE_LABEL_MAP,
  FABRIC_TYPES,
  ISTANBUL_DISTRICTS,
  MAIN_CATEGORIES,
  REQUEST_TYPE_LABEL_MAP,
} from '@/lib/constants';
import {
  quickAdminCompanySchema,
  type QuickAdminCompanyInput,
} from '@/lib/validations';
import {
  cn,
  formatNumber,
  formatRelativeDate,
  generateTurkishSlug,
  getDistrictDefaultCoords,
} from '@/lib/utils';
import { MOCK_COMPANIES, MOCK_RFQS } from '@/lib/mock-data';
import type { CompanyWithSpecialties, RfqRequest } from '@/types/database';

export default function AdminHizliEklePage() {
  const [recentCompanies, setRecentCompanies] = React.useState<
    CompanyWithSpecialties[]
  >([]);
  const [editingCompanyId, setEditingCompanyId] = React.useState<string | null>(
    null
  );
  const [loadingList, setLoadingList] = React.useState(() =>
    isBrowserSupabaseConfigured()
  );
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [locating, setLocating] = React.useState(false);
  const [deleteTarget, setDeleteTarget] =
    React.useState<CompanyWithSpecialties | null>(null);
  const [recentRfqs, setRecentRfqs] = React.useState<RfqRequest[]>([]);
  const [deleteRfqTarget, setDeleteRfqTarget] =
    React.useState<RfqRequest | null>(null);
  const [openRfqCount, setOpenRfqCount] = React.useState<number>(() =>
    isBrowserSupabaseConfigured() ? 0 : MOCK_RFQS.filter((r) => r.status === 'open').length
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<QuickAdminCompanyInput>({
    resolver: zodResolver(quickAdminCompanySchema),
    defaultValues: {
      name: '',
      company_type: 'fason_atolye',
      whatsapp_number: '',
      phone_number: '',
      district: 'Merter',
      neighborhood: 'Mehmet Nesih Özmen Mah.',
      full_address: '',
      min_order_qty: 50,
      lead_time_days: 14,
      monthly_capacity: undefined,
      main_category: MAIN_CATEGORIES[0].name,
      sub_tags: [],
      fabric_types: [],
      description: '',
      instagram_handle: '',
      cover_image_url: '',
      gallery_urls: [],
      is_verified: true,
      is_featured: false,
      latitude: 41.0082,
      longitude: 28.8852,
    },
  });

  const watched = watch();
  const activeCategoryObj = MAIN_CATEGORIES.find(
    (c) => c.name === watched.main_category
  );

  const loadRecentCompanies = React.useCallback(async () => {
    if (!isBrowserSupabaseConfigured()) {
      setRecentCompanies(MOCK_COMPANIES);
      setRecentRfqs(MOCK_RFQS);
      setLoadingList(false);
      return;
    }

    try {
      const supabase = createClient();
      const [compRes, rfqCountRes, rfqListRes] = await Promise.all([
        supabase
          .from('companies')
          .select('*, company_specialties(*)')
          .order('created_at', { ascending: false })
          .limit(30),
        supabase
          .from('rfq_requests')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'open'),
        supabase
          .from('rfq_requests')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(20),
      ]);
      setRecentCompanies((compRes.data as CompanyWithSpecialties[] | null) ?? []);
      setOpenRfqCount(rfqCountRes.count ?? 0);
      setRecentRfqs((rfqListRes.data as RfqRequest[] | null) ?? []);
    } catch (err) {
      console.error('[AdminHizliEklePage] Liste yükleme hatası:', err);
    } finally {
      setLoadingList(false);
    }
  }, []);

  React.useEffect(() => {
    void loadRecentCompanies();
  }, [loadRecentCompanies]);

  function handleSelectDistrict(districtName: string) {
    setValue('district', districtName, { shouldValidate: true });
    const coords = getDistrictDefaultCoords(districtName);
    setValue('latitude', coords.lat);
    setValue('longitude', coords.lng);
  }

  function handleCaptureGps() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      toast.error('Cihazınız GPS konum bilgisini desteklemiyor.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setValue('latitude', Number(position.coords.latitude.toFixed(6)));
        setValue('longitude', Number(position.coords.longitude.toFixed(6)));
        toast.success('Güncel GPS konumunuz forma aktarıldı!');
        setLocating(false);
      },
      () => {
        toast.error('Konum izni alınamadı. Semt varsayılan koordinatı kullanılacak.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function toggleArrayField(field: 'sub_tags' | 'fabric_types', item: string) {
    const current = watched[field] ?? [];
    const next = current.includes(item)
      ? current.filter((x) => x !== item)
      : [...current, item];
    setValue(field, next);
  }

  function startEditingCompany(company: CompanyWithSpecialties) {
    const firstSpec = company.company_specialties[0];
    setEditingCompanyId(company.id);
    reset({
      name: company.name,
      company_type: company.company_type,
      whatsapp_number: company.whatsapp_number,
      phone_number: company.phone_number ?? '',
      district: company.district,
      neighborhood: company.neighborhood ?? '',
      full_address: company.full_address ?? '',
      min_order_qty: company.min_order_qty,
      lead_time_days: company.lead_time_days,
      monthly_capacity: company.monthly_capacity ?? undefined,
      main_category: firstSpec?.main_category ?? MAIN_CATEGORIES[0].name,
      sub_tags: firstSpec?.sub_tags ?? [],
      fabric_types: firstSpec?.fabric_types ?? [],
      description: company.description ?? '',
      instagram_handle: company.instagram_handle ?? '',
      cover_image_url: company.cover_image_url ?? '',
      gallery_urls: Array.from(
        new Set(
          [company.cover_image_url, ...(company.gallery_urls ?? [])].filter(
            (u): u is string => Boolean(u)
          )
        )
      ),
      is_verified: company.is_verified,
      is_featured: company.is_featured,
      latitude: company.latitude ?? undefined,
      longitude: company.longitude ?? undefined,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    toast.info(`"${company.name}" hızlı güncelleme için forma yüklendi.`);
  }

  function cancelEditing() {
    setEditingCompanyId(null);
    reset({
      name: '',
      company_type: 'fason_atolye',
      whatsapp_number: '',
      phone_number: '',
      district: 'Merter',
      neighborhood: 'Mehmet Nesih Özmen Mah.',
      full_address: '',
      min_order_qty: 50,
      lead_time_days: 14,
      monthly_capacity: undefined,
      main_category: MAIN_CATEGORIES[0].name,
      sub_tags: [],
      fabric_types: [],
      description: '',
      instagram_handle: '',
      cover_image_url: '',
      gallery_urls: [],
      is_verified: true,
      is_featured: false,
      latitude: 41.0082,
      longitude: 28.8852,
    });
  }

  async function onSubmit(data: QuickAdminCompanyInput) {
    if (!isBrowserSupabaseConfigured()) {
      if (editingCompanyId) {
        setRecentCompanies((prev) =>
          prev.map((c) =>
            c.id === editingCompanyId
              ? {
                  ...c,
                  name: data.name,
                  company_type: data.company_type,
                  whatsapp_number: data.whatsapp_number,
                  phone_number: data.phone_number ?? null,
                  district: data.district,
                  neighborhood: data.neighborhood ?? null,
                  full_address: data.full_address ?? null,
                  min_order_qty: data.min_order_qty,
                  lead_time_days: data.lead_time_days,
                  description: data.description ?? c.description,
                  is_verified: data.is_verified,
                  is_featured: data.is_featured,
                }
              : c
          )
        );
        toast.success(`"${data.name}" demo modunda güncellendi!`);
        cancelEditing();
      } else {
        const newMock: CompanyWithSpecialties = {
          id: `mock-${Date.now()}`,
          owner_id: null,
          slug: generateTurkishSlug(data.name),
          name: data.name,
          company_type: data.company_type,
          description:
            data.description ||
            `${data.district} bölgesinde ${data.main_category} alanında faaliyet gösteren tedarikçi.`,
          min_order_qty: data.min_order_qty,
          monthly_capacity: data.monthly_capacity ?? null,
          lead_time_days: data.lead_time_days,
          district: data.district,
          neighborhood: data.neighborhood ?? null,
          full_address: data.full_address ?? null,
          latitude: data.latitude ?? 41.0082,
          longitude: data.longitude ?? 28.8852,
          whatsapp_number: data.whatsapp_number,
          phone_number: data.phone_number ?? null,
          instagram_handle: data.instagram_handle ?? null,
          is_verified: data.is_verified,
          is_featured: data.is_featured,
          view_count: 1,
          cover_image_url: data.cover_image_url || data.gallery_urls[0] || null,
          gallery_urls: data.gallery_urls,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          company_specialties: [
            {
              id: `spec-${Date.now()}`,
              company_id: `mock-${Date.now()}`,
              main_category: data.main_category,
              sub_tags: data.sub_tags,
              fabric_types: data.fabric_types,
            },
          ],
        };
        setRecentCompanies((prev) => [newMock, ...prev]);
        toast.success(`"${data.name}" demo listesine eklendi!`);
        cancelEditing();
      }
      return;
    }

    try {
      const res = editingCompanyId
        ? await quickUpdateCompanyAction(editingCompanyId, data)
        : await quickCreateCompanyAction(data);
      if (!res.success) {
        toast.error(res.message);
        return;
      }

      toast.success(res.message);
      setEditingCompanyId(null);
      reset({
        name: '',
        company_type: data.company_type,
        whatsapp_number: '',
        phone_number: '',
        district: data.district,
        neighborhood: data.neighborhood ?? '',
        full_address: '',
        min_order_qty: 50,
        lead_time_days: 14,
        monthly_capacity: undefined,
        main_category: data.main_category,
        sub_tags: [],
        fabric_types: [],
        description: '',
        instagram_handle: '',
        cover_image_url: '',
        gallery_urls: [],
        is_verified: true,
        is_featured: false,
        latitude: data.latitude,
        longitude: data.longitude,
      });
      await loadRecentCompanies();
    } catch {
      toast.error('Saha kaydı sırasında beklenmeyen bir hata oluştu.');
    }
  }

  async function handleToggleVerified(company: CompanyWithSpecialties) {
    if (!isBrowserSupabaseConfigured()) {
      setRecentCompanies((prev) =>
        prev.map((c) =>
          c.id === company.id ? { ...c, is_verified: !c.is_verified } : c
        )
      );
      toast.success(
        !company.is_verified
          ? 'Firma "Onaylı Üretici" olarak işaretlendi.'
          : 'Firmanın onay rozeti kaldırıldı.'
      );
      return;
    }
    setBusyId(company.id);
    try {
      const res = await toggleCompanyVerifiedAction({
        companyId: company.id,
        isVerified: !company.is_verified,
      });
      if (!res.success) toast.error(res.message);
      else {
        toast.success(res.message);
        await loadRecentCompanies();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleFeatured(company: CompanyWithSpecialties) {
    if (!isBrowserSupabaseConfigured()) {
      setRecentCompanies((prev) =>
        prev.map((c) =>
          c.id === company.id ? { ...c, is_featured: !c.is_featured } : c
        )
      );
      toast.success(
        !company.is_featured
          ? 'Firma ana sayfada öne çıkarıldı.'
          : 'Firma öne çıkanlardan kaldırıldı.'
      );
      return;
    }
    setBusyId(company.id);
    try {
      const res = await toggleCompanyFeaturedAction({
        companyId: company.id,
        isFeatured: !company.is_featured,
      });
      if (!res.success) toast.error(res.message);
      else {
        toast.success(res.message);
        await loadRecentCompanies();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const company = deleteTarget;
    if (!isBrowserSupabaseConfigured()) {
      setRecentCompanies((prev) => prev.filter((c) => c.id !== company.id));
      toast.success('Firma kaydı listeden silindi.');
      setDeleteTarget(null);
      return;
    }
    setBusyId(company.id);
    try {
      const res = await deleteCompanyAdminAction(company.id);
      if (!res.success) toast.error(res.message);
      else {
        toast.success(res.message);
        setDeleteTarget(null);
        await loadRecentCompanies();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleRfqStatus(rfq: RfqRequest) {
    const nextStatus = rfq.status === 'open' ? 'closed' : 'open';
    if (!isBrowserSupabaseConfigured()) {
      setRecentRfqs((prev) =>
        prev.map((item) =>
          item.id === rfq.id ? { ...item, status: nextStatus } : item
        )
      );
      setOpenRfqCount((prev) => (nextStatus === 'open' ? prev + 1 : Math.max(0, prev - 1)));
      toast.success(
        nextStatus === 'closed'
          ? 'Üretim talebi kapatıldı.'
          : 'Üretim talebi yeniden açıldı.'
      );
      return;
    }
    setBusyId(rfq.id);
    try {
      const res = await toggleRfqStatusAdminAction({
        requestId: rfq.id,
        status: nextStatus,
      });
      if (!res.success) toast.error(res.message);
      else {
        toast.success(res.message);
        await loadRecentCompanies();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDeleteRfq() {
    if (!deleteRfqTarget) return;
    const target = deleteRfqTarget;
    if (!isBrowserSupabaseConfigured()) {
      setRecentRfqs((prev) => prev.filter((item) => item.id !== target.id));
      if (target.status === 'open') {
        setOpenRfqCount((prev) => Math.max(0, prev - 1));
      }
      toast.success('Üretim talebi listeden silindi.');
      setDeleteRfqTarget(null);
      return;
    }
    setBusyId(target.id);
    try {
      const res = await deleteRfqAdminAction(target.id);
      if (!res.success) toast.error(res.message);
      else {
        toast.success(res.message);
        setDeleteRfqTarget(null);
        await loadRecentCompanies();
      }
    } finally {
      setBusyId(null);
    }
  }

  const verifiedCount = recentCompanies.filter((c) => c.is_verified).length;
  const featuredCount = recentCompanies.filter((c) => c.is_featured).length;
  const totalViews = recentCompanies.reduce((sum, c) => sum + c.view_count, 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8 space-y-8">
      {/* Üst Başlık */}
      <div className="rounded-2xl bg-gradient-to-r from-brand-navy to-brand-corporate p-5 sm:p-6 text-white shadow-card">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-sky-200 mb-2.5">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>TopdanBul Kurucu Saha Ekranı</span>
        </div>
        <h1 className="font-display text-xl sm:text-2xl font-extrabold flex items-center gap-2">
          <Zap className="h-6 w-6 shrink-0 text-amber-300" />
          <span>60 Saniyede Hızlı Merter Dükkân Kaydı</span>
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-blue-100/90">
          Sahada gezdiğiniz atölye ve toptancıları kartvizit fotoğrafıyla
          birlikte tek ekranda sisteme ekleyin, anında haritada yayınlayın.
        </p>
      </div>

      {/* Merkezi Admin Özet Metrik Şeridi */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Kayıtlı Firma</p>
          <p className="mt-1 font-display text-xl font-extrabold text-brand-navy">
            {formatNumber(recentCompanies.length)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Saha Onaylı</p>
          <p className="mt-1 font-display text-xl font-extrabold text-[#0284C7]">
            {formatNumber(verifiedCount)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Öne Çıkan</p>
          <p className="mt-1 font-display text-xl font-extrabold text-amber-600">
            {formatNumber(featuredCount)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Açık Talep</p>
          <p className="mt-1 font-display text-xl font-extrabold text-emerald-600">
            {formatNumber(openRfqCount)}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Görüntülenme</p>
          <p className="mt-1 font-display text-xl font-extrabold text-brand-corporate">
            {formatNumber(totalViews)}
          </p>
        </div>
      </div>

      {/* Hızlı Kayıt Formu */}
      <form
        onSubmit={handleSubmit(onSubmit, () => {
          toast.error('Lütfen formdaki zorunlu saha kayıt alanlarını kontrol edin.');
        })}
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card space-y-5"
        noValidate
      >
        {editingCompanyId && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
            <span>Mevcut bir firmayı hızlı düzenleme modundasınız.</span>
            <button
              type="button"
              onClick={cancelEditing}
              className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 font-bold text-amber-900 border border-amber-200 hover:bg-amber-100"
            >
              <X className="h-3.5 w-3.5" />
              Yeni Kayda Dön
            </button>
          </div>
        )}

        {/* Firma Adı + WhatsApp */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="admin-name" className="b2b-label">
              Firma / Dükkân Adı *
            </label>
            <input
              id="admin-name"
              type="text"
              placeholder="Örn: Özdemir Penye Atölyesi"
              {...register('name')}
              className="b2b-input"
            />
            {errors.name && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="admin-wa" className="b2b-label">
              WhatsApp Numarası *
            </label>
            <input
              id="admin-wa"
              type="tel"
              placeholder="0532 555 44 33"
              {...register('whatsapp_number')}
              className="b2b-input"
            />
            {errors.whatsapp_number && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.whatsapp_number.message}
              </p>
            )}
          </div>
        </div>

        {/* Firma Tipi — Soft Segmented Seçici */}
        <div>
          <label className="b2b-label">Firma Tipi *</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-2xl bg-slate-100/90 p-1.5">
            {COMPANY_TYPES.map((t) => {
              const active = watched.company_type === t.value;
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() =>
                    setValue('company_type', t.value, { shouldValidate: true })
                  }
                  className={cn(
                    'rounded-xl px-3 py-2.5 text-xs font-semibold transition-all duration-200',
                    active
                      ? 'bg-white text-brand-primary shadow-sm font-bold'
                      : 'text-slate-500 hover:text-slate-800'
                  )}
                >
                  {t.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bölge + GPS Konum Yakalama */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="b2b-label mb-0">Bölge / Semt *</label>
            <button
              type="button"
              disabled={locating}
              onClick={handleCaptureGps}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-soft border border-brand-soft-border px-3 py-1.5 text-xs font-bold text-brand-corporate hover:bg-blue-100 disabled:opacity-60"
            >
              {locating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LocateFixed className="h-3.5 w-3.5 text-brand-primary" />
              )}
              GPS Konumumu Al
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ISTANBUL_DISTRICTS.map((dist) => {
              const active = watched.district === dist.name;
              return (
                <button
                  key={dist.name}
                  type="button"
                  onClick={() => handleSelectDistrict(dist.name)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-bold transition-colors',
                    active
                      ? 'border-brand-primary bg-brand-primary text-white'
                      : 'border-slate-200 bg-white text-slate-600'
                  )}
                >
                  {dist.name}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              id="admin-neighborhood"
              type="text"
              aria-label="Mahalle"
              placeholder="Mahalle (ör: Mehmet Nesih Özmen Mah.)"
              {...register('neighborhood')}
              className="b2b-input"
            />
            <input
              id="admin-full-address"
              type="text"
              aria-label="Açık adres"
              placeholder="Sokak / Bina No / Kat"
              {...register('full_address')}
              className="b2b-input"
            />
          </div>
        </div>

        {/* MOQ, Termin, Instagram */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="admin-moq" className="b2b-label">
              Min. MOQ
            </label>
            <input
              id="admin-moq"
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
            <label htmlFor="admin-lead" className="b2b-label">
              Termin (Gün)
            </label>
            <input
              id="admin-lead"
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
          <div className="col-span-2 sm:col-span-1">
            <label htmlFor="admin-ig" className="b2b-label">
              Instagram
            </label>
            <input
              id="admin-ig"
              type="text"
              placeholder="@firma"
              {...register('instagram_handle')}
              className="b2b-input"
            />
          </div>
        </div>

        {/* Kategori + Hızlı Etiketler */}
        <div className="space-y-3 rounded-xl bg-brand-bg border border-slate-200 p-4">
          <div>
            <label htmlFor="admin-cat" className="b2b-label">
              Ana Kategori *
            </label>
            <select
              id="admin-cat"
              {...register('main_category')}
              onChange={(e) => {
                setValue('main_category', e.target.value);
                setValue('sub_tags', []);
              }}
              className="b2b-input"
            >
              {MAIN_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {activeCategoryObj && (
            <div className="flex flex-wrap gap-1.5">
              {activeCategoryObj.subTags.map((tag) => {
                const active = (watched.sub_tags ?? []).includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleArrayField('sub_tags', tag)}
                    className={cn(
                      'rounded-full border px-2.5 py-1 text-xs font-semibold',
                      active
                        ? 'border-brand-primary bg-brand-primary text-white'
                        : 'border-slate-200 bg-white text-slate-600'
                    )}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          )}

          <div>
            <p className="text-xs font-semibold text-slate-500 mb-1.5">
              Öne Çıkan Kumaşlar (Opsiyonel):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {FABRIC_TYPES.slice(0, 12).map((fabric) => {
                const active = (watched.fabric_types ?? []).includes(fabric);
                return (
                  <button
                    key={fabric}
                    type="button"
                    onClick={() => toggleArrayField('fabric_types', fabric)}
                    className={cn(
                      'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                      active
                        ? 'border-brand-corporate bg-brand-corporate text-white'
                        : 'border-slate-200 bg-white text-slate-600'
                    )}
                  >
                    {fabric}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Kısa Not */}
        <div>
          <label htmlFor="admin-desc" className="b2b-label">
            Saha Notu / Açıklama (Opsiyonel)
          </label>
          <textarea
            id="admin-desc"
            rows={2}
            placeholder="Makine sayısı, kalite seviyesi, numune durumu..."
            {...register('description')}
            className="b2b-input"
          />
        </div>

        {/* Fotoğraf Yükleme */}
        <ImageUploader
          bucket="company-images"
          folder="field-onboarding"
          value={watched.gallery_urls ?? []}
          onChange={(urls) => setValue('gallery_urls', urls)}
          coverUrl={watched.cover_image_url || null}
          onCoverChange={(url) => setValue('cover_image_url', url ?? '')}
          maxFiles={6}
          label="Dükkân / Numune Fotoğrafları"
          helperText="Telefondan doğrudan fotoğraf çekip yükleyebilirsiniz."
        />

        {/* Onaylı / Öne Çıkan Seçenekleri */}
        <div className="flex flex-wrap items-center gap-6 pt-1">
          <label
            htmlFor="admin-verified"
            className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-brand-navy"
          >
            <input
              id="admin-verified"
              type="checkbox"
              {...register('is_verified')}
              className="h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary"
            />
            <BadgeCheck className="h-4 w-4 text-[#0284C7]" />
            Saha Onaylı Firma (is_verified)
          </label>

          <label
            htmlFor="admin-featured"
            className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-brand-navy"
          >
            <input
              id="admin-featured"
              type="checkbox"
              {...register('is_featured')}
              className="h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary"
            />
            <Star className="h-4 w-4 text-amber-500" />
            Ana Sayfada Öne Çıkar (is_featured)
          </label>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full py-3.5 text-sm font-bold"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {editingCompanyId ? 'Güncelleniyor...' : 'Firma Yayına Alınıyor...'}
            </>
          ) : (
            <>
              <Zap className="h-4 w-4" />
              {editingCompanyId
                ? 'Tek Tıkla Firmayı Güncelle'
                : 'Firmayı Hemen Kaydet ve Yayınla'}
            </>
          )}
        </button>
      </form>

      {/* Son Eklenen Firmalar & Hızlı Onay/Öne Çıkarma Yönetimi */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base sm:text-lg font-bold text-brand-navy">
            Son Eklenen Firmalar ({recentCompanies.length})
          </h2>
          <Link
            href="/kesfet"
            className="text-xs font-bold text-brand-primary hover:underline"
          >
            Keşfet’te Gör
          </Link>
        </div>

        {loadingList ? (
          <div className="py-8 flex justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-brand-primary" />
          </div>
        ) : recentCompanies.length === 0 ? (
          <p className="text-sm text-slate-500">Henüz kayıtlı firma bulunmuyor.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentCompanies.map((company) => (
              <div
                key={company.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-3.5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/firma/${company.slug}`}
                      className="font-display text-sm font-bold text-brand-navy hover:text-brand-primary truncate"
                    >
                      {company.name}
                    </Link>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      {COMPANY_TYPE_LABEL_MAP[company.company_type]}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {company.district} • MOQ: {company.min_order_qty} • WA:{' '}
                    {company.whatsapp_number}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === company.id}
                    onClick={() => startEditingCompany(company)}
                    className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-brand-soft px-2.5 py-1.5 text-xs font-bold text-brand-corporate hover:bg-blue-100"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Düzenle
                  </button>

                  <button
                    type="button"
                    disabled={busyId === company.id}
                    onClick={() => handleToggleVerified(company)}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors',
                      company.is_verified
                        ? 'border-sky-200 bg-[#0284C7] text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    )}
                  >
                    <BadgeCheck className="h-3.5 w-3.5" />
                    {company.is_verified ? 'Onaylı' : 'Onayla'}
                  </button>

                  <button
                    type="button"
                    disabled={busyId === company.id}
                    onClick={() => handleToggleFeatured(company)}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors',
                      company.is_featured
                        ? 'border-amber-300 bg-amber-50 text-amber-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    )}
                  >
                    <Star className="h-3.5 w-3.5" />
                    {company.is_featured ? 'Öne Çıkan' : 'Öne Çıkar'}
                  </button>

                  <Link
                    href={`/firma/${company.slug}`}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                    aria-label="Firma sayfasına git"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>

                  <button
                    type="button"
                    disabled={busyId === company.id}
                    onClick={() => setDeleteTarget(company)}
                    className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                    aria-label="Firmayı sil"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Üretim Talepleri (RFQ) Moderasyonu */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-brand-navy flex items-center gap-2">
              <ClipboardList className="h-5 w-5 shrink-0 text-brand-primary" />
              <span>Üretim Talepleri (RFQ) Moderasyonu ({recentRfqs.length})</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Uygunsuz veya spam talepleri tek tıkla kapatabilir ya da kalıcı
              olarak kaldırabilirsiniz.
            </p>
          </div>
          <Link
            href="/talepler"
            className="text-xs font-bold text-brand-primary hover:underline"
          >
            Talep Pazarını Gör
          </Link>
        </div>

        {loadingList ? (
          <div className="py-8 flex justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-brand-primary" />
          </div>
        ) : recentRfqs.length === 0 ? (
          <p className="text-sm text-slate-500">Henüz açılmış üretim talebi bulunmuyor.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentRfqs.map((rfq) => (
              <div
                key={rfq.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-3.5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-bold',
                        rfq.status === 'open'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      )}
                    >
                      {rfq.status === 'open' ? 'Açık' : 'Kapalı'}
                    </span>
                    <span className="rounded bg-brand-soft px-2 py-0.5 text-[10px] font-bold text-brand-corporate">
                      {REQUEST_TYPE_LABEL_MAP[rfq.request_type]}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {formatRelativeDate(rfq.created_at)}
                    </span>
                  </div>
                  <Link
                    href={`/talepler/${rfq.id}`}
                    className="mt-1 block font-display text-sm font-bold text-brand-navy hover:text-brand-primary line-clamp-1"
                  >
                    {rfq.title}
                  </Link>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {rfq.main_category} • {formatNumber(rfq.quantity)} Adet/Kg
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === rfq.id}
                    onClick={() => handleToggleRfqStatus(rfq)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                  >
                    {rfq.status === 'open' ? (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        Kapat
                      </>
                    ) : (
                      <>
                        <Unlock className="h-3.5 w-3.5" />
                        Tekrar Aç
                      </>
                    )}
                  </button>

                  <Link
                    href={`/talepler/${rfq.id}`}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                    aria-label="Talep detayına git"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>

                  <button
                    type="button"
                    disabled={busyId === rfq.id}
                    onClick={() => setDeleteRfqTarget(rfq)}
                    className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-60"
                    aria-label="Talebi kalıcı sil"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Firma Kaydını Sil"
        description={`"${deleteTarget?.name ?? ''}" kaydını platformdan kalıcı olarak silmek istediğinize emin misiniz?`}
        confirmLabel="Evet, Firmayı Sil"
        cancelLabel="Vazgeç"
        variant="danger"
        busy={Boolean(deleteTarget && busyId === deleteTarget.id)}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        open={Boolean(deleteRfqTarget)}
        title="Üretim Talebini Kaldır"
        description={`"${deleteRfqTarget?.title ?? ''}" başlıklı üretim talebini ve gelen tüm tekliflerini kalıcı olarak silmek istediğinize emin misiniz?`}
        confirmLabel="Evet, Talebi Sil"
        cancelLabel="Vazgeç"
        variant="danger"
        busy={Boolean(deleteRfqTarget && busyId === deleteRfqTarget.id)}
        onConfirm={() => void handleConfirmDeleteRfq()}
        onCancel={() => setDeleteRfqTarget(null)}
      />
    </div>
  );
}
