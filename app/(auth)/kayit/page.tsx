'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  Building2,
  Factory,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShoppingBag,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { registerAction } from '@/actions/auth.actions';
import { registerSchema, type RegisterInput } from '@/lib/validations';
import { cn } from '@/lib/utils';

function KayitFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole: 'buyer' | 'supplier' =
    searchParams.get('tip') === 'uretici' ? 'supplier' : 'buyer';

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      full_name: '',
      email: '',
      password: '',
      phone: '',
      company_name: '',
      role: defaultRole,
      accept_terms: false as unknown as true,
      marketing_consent: false,
    },
  });

  const selectedRole = watch('role');

  async function onSubmit(data: RegisterInput) {
    try {
      const result = await registerAction(data);
      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);

      if (result.data?.needsEmailConfirmation) {
        router.push(
          result.data.role === 'supplier' ? '/giris?tip=uretici' : '/giris'
        );
      } else if (result.data?.role === 'supplier') {
        router.push('/panel/uretici');
        router.refresh();
      } else {
        router.push('/panel/musteri');
        router.refresh();
      }
    } catch {
      toast.error('Kayıt sırasında beklenmeyen bir hata oluştu.');
    }
  }

  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-brand-bg px-4 py-8 sm:py-14 flex items-center justify-center">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-block">
            <BrandLogo size="lg" variant="light" />
          </Link>
          <h1 className="mt-5 font-display text-2xl sm:text-3xl font-bold text-brand-navy">
            TopdanBul Ağına Katılın
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            İstanbul tekstil ekosistemindeki üreticilerle veya alıcı markalarla
            hemen buluşun.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            {/* Rol Seçimi: Soft Modern Segmented Seçici */}
            <div className="space-y-2.5">
              <label className="b2b-label">Hesap Türünüz *</label>
              <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100/90 p-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setValue('role', 'buyer', { shouldValidate: true })
                  }
                  className={cn(
                    'flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 rounded-xl px-2.5 sm:px-3.5 py-2.5 sm:py-3 text-center sm:text-left text-xs sm:text-sm font-semibold transition-all duration-200',
                    selectedRole === 'buyer'
                      ? 'bg-white text-brand-navy shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors',
                      selectedRole === 'buyer'
                        ? 'bg-blue-50 text-brand-primary'
                        : 'bg-transparent text-slate-400'
                    )}
                  >
                    <ShoppingBag className="h-4 w-4" />
                  </span>
                  <span className="leading-tight">Marka / Alıcıyım</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setValue('role', 'supplier', { shouldValidate: true })
                  }
                  className={cn(
                    'flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 rounded-xl px-2.5 sm:px-3.5 py-2.5 sm:py-3 text-center sm:text-left text-xs sm:text-sm font-semibold transition-all duration-200',
                    selectedRole === 'supplier'
                      ? 'bg-white text-brand-navy shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors',
                      selectedRole === 'supplier'
                        ? 'bg-blue-50 text-brand-primary'
                        : 'bg-transparent text-slate-400'
                    )}
                  >
                    <Factory className="h-4 w-4" />
                  </span>
                  <span className="leading-tight">Üretici / Toptancıyım</span>
                </button>
              </div>

              <p className="rounded-xl bg-slate-50/90 px-3.5 py-2 text-xs text-slate-500 leading-relaxed">
                {selectedRole === 'supplier'
                  ? 'Fason atölyeniz, toptan mağazanız veya kumaş deponuz için vitrin açıp yeni giyim markalarına ulaşın.'
                  : 'Fason üretim yaptırmak, düşük adetli toptan almak veya kumaş tedarik etmek için üreticilerle doğrudan bağlanın.'}
              </p>

              {errors.role && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.role.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="full_name" className="b2b-label">
                  Ad Soyad *
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="full_name"
                    type="text"
                    placeholder="Ahmet Yılmaz"
                    {...register('full_name')}
                    className="b2b-input pl-10"
                  />
                </div>
                {errors.full_name && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.full_name.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="company_name" className="b2b-label">
                  {selectedRole === 'supplier'
                    ? 'Firma / Atölye Adı'
                    : 'Marka / Butik Adı'}
                </label>
                <div className="relative">
                  <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="company_name"
                    type="text"
                    placeholder={
                      selectedRole === 'supplier'
                        ? 'Karahan Tekstil'
                        : 'Nordic Streetwear'
                    }
                    {...register('company_name')}
                    className="b2b-input pl-10"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="email" className="b2b-label">
                E-Posta Adresi *
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="ornek@markaniz.com"
                  {...register('email')}
                  className="b2b-input pl-10"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="phone" className="b2b-label">
                  Telefon / WhatsApp
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="phone"
                    type="tel"
                    placeholder="0532 123 45 67"
                    {...register('phone')}
                    className="b2b-input pl-10"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="password" className="b2b-label">
                  Şifre *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="En az 6 karakter"
                    {...register('password')}
                    className="b2b-input pl-10"
                  />
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
              {/* Zorunlu: Sözleşme & KVKK Aydınlatma Okuma Onayı */}
              <div>
                <label
                  htmlFor="register-accept-terms"
                  className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-700 leading-relaxed"
                >
                  <input
                    id="register-accept-terms"
                    type="checkbox"
                    {...register('accept_terms')}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary"
                  />
                  <span>
                    <Link
                      href="/kullanim-kosullari"
                      target="_blank"
                      className="font-semibold text-brand-primary hover:underline"
                    >
                      Kullanım Koşulları
                    </Link>
                    {"’nı ve "}
                    <Link
                      href="/on-bilgilendirme-formu"
                      target="_blank"
                      className="font-semibold text-brand-primary hover:underline"
                    >
                      Ön Bilgilendirme Formu
                    </Link>
                    {"’nu kabul ediyorum; "}
                    <Link
                      href="/kvkk"
                      target="_blank"
                      className="font-semibold text-brand-primary hover:underline"
                    >
                      KVKK Aydınlatma Metni
                    </Link>
                    {"’ni okudum. *"}
                  </span>
                </label>
                {errors.accept_terms && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.accept_terms.message}
                  </p>
                )}
              </div>

              {/* Ayrı ve Opsiyonel: İYS Ticari Elektronik İleti Açık Rızası */}
              <div className="pt-2.5 border-t border-slate-200/80">
                <label
                  htmlFor="register-marketing-consent"
                  className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600 leading-relaxed"
                >
                  <input
                    id="register-marketing-consent"
                    type="checkbox"
                    {...register('marketing_consent')}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary"
                  />
                  <span>
                    TopdanBul tarafından kampanya, duyuru ve ticari elektronik
                    ileti (e-posta/SMS) gönderilmesine{' '}
                    <strong>İYS</strong> kapsamında açık rıza veriyorum.{' '}
                    <span className="text-slate-400">(İsteğe bağlı)</span>
                  </span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full py-3 text-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Hesap Oluşturuluyor...
                </>
              ) : (
                <>
                  Ücretsiz Hesap Oluştur
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-600">
          Zaten bir hesabınız var mı?{' '}
          <Link
            href={selectedRole === 'supplier' ? '/giris?tip=uretici' : '/giris'}
            className="font-bold text-brand-primary hover:text-brand-primary-hover"
          >
            Giriş Yapın
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function KayitPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-brand-primary" />
        </div>
      }
    >
      <KayitFormContent />
    </React.Suspense>
  );
}
