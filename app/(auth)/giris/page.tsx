'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  Factory,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { loginAction } from '@/actions/auth.actions';
import { loginSchema, type LoginInput } from '@/lib/validations';
import { cn } from '@/lib/utils';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next');
  const authError = searchParams.get('error');
  const initialTab =
    searchParams.get('tip') === 'uretici' ? 'supplier' : 'buyer';

  const [loginRole, setLoginRole] = React.useState<'buyer' | 'supplier'>(
    initialTab
  );

  React.useEffect(() => {
    if (authError === 'dogrulama') {
      toast.error(
        'E-posta doğrulama veya şifre sıfırlama bağlantısı geçersiz ya da süresi dolmuş.'
      );
    }
  }, [authError]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(data: LoginInput) {
    try {
      const result = await loginAction(data, loginRole);
      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      const role = result.data?.role;

      if (nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//')) {
        router.push(nextPath);
      } else if (role === 'admin') {
        router.push('/admin/hizli-ekle');
      } else if (role === 'supplier') {
        router.push('/panel/uretici');
      } else {
        router.push('/panel/musteri');
      }
      router.refresh();
    } catch {
      toast.error('Giriş sırasında beklenmeyen bir hata oluştu.');
    }
  }

  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-brand-bg px-4 py-8 sm:py-16 flex items-center justify-center">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-block">
            <BrandLogo size="lg" variant="light" />
          </Link>
          <h1 className="mt-5 font-display text-2xl font-bold text-brand-navy">
            {loginRole === 'supplier'
              ? 'Üretici & Toptancı Girişi'
              : 'Marka & Müşteri Girişi'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {loginRole === 'supplier'
              ? 'Mağaza vitrininizi, tekliflerinizi ve müşteri tıklamalarınızı yönetin.'
              : 'Üretim taleplerinizi, gelen teklifleri ve favori atölyelerinizi yönetin.'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-card space-y-5">
          {/* Giriş Türü Ayrımı: Soft Segmented Seçici */}
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100/90 p-1.5">
            <button
              type="button"
              onClick={() => setLoginRole('buyer')}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap rounded-xl py-2.5 px-2.5 sm:px-3 text-xs sm:text-sm font-semibold transition-all duration-200',
                loginRole === 'buyer'
                  ? 'bg-white text-brand-navy shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              )}
            >
              <ShoppingBag
                className={cn(
                  'h-4 w-4 shrink-0',
                  loginRole === 'buyer' ? 'text-brand-primary' : 'text-slate-400'
                )}
              />
              <span>Müşteri Girişi</span>
            </button>

            <button
              type="button"
              onClick={() => setLoginRole('supplier')}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap rounded-xl py-2.5 px-2.5 sm:px-3 text-xs sm:text-sm font-semibold transition-all duration-200',
                loginRole === 'supplier'
                  ? 'bg-white text-brand-navy shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              )}
            >
              <Factory
                className={cn(
                  'h-4 w-4 shrink-0',
                  loginRole === 'supplier'
                    ? 'text-brand-primary'
                    : 'text-slate-400'
                )}
              />
              <span>Üretici Girişi</span>
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div>
              <label htmlFor="email" className="b2b-label">
                E-Posta Adresi
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder={
                    loginRole === 'supplier'
                      ? 'atolye@firmaniz.com'
                      : 'ad.soyad@markaniz.com'
                  }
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

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="b2b-label mb-0">
                  Şifre
                </label>
                <Link
                  href="/sifremi-unuttum"
                  className="text-xs font-semibold text-brand-primary hover:text-brand-primary-hover hover:underline"
                >
                  Şifremi unuttum
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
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

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full py-3 text-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Giriş Yapılıyor...
                </>
              ) : (
                <>
                  {loginRole === 'supplier'
                    ? 'Üretici Paneline Giriş Yap'
                    : 'Müşteri Paneline Giriş Yap'}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="flex items-center gap-2 rounded-xl bg-brand-soft/70 border border-brand-soft-border px-3.5 py-2.5 text-xs text-brand-corporate">
            <ShieldCheck className="h-4 w-4 shrink-0 text-brand-primary" />
            <span>
              {loginRole === 'supplier'
                ? 'Üretici hesabınızla mağaza vitrininizi düzenleyebilir ve açık taleplere teklif verebilirsiniz.'
                : 'Müşteri hesabınızla ücretsiz talep açabilir, üreticilerden komisyonsuz teklif alabilirsiniz.'}
            </span>
          </div>
        </div>

        <p className="text-center text-sm text-slate-600">
          Henüz hesabınız yok mu?{' '}
          <Link
            href={loginRole === 'supplier' ? '/kayit?tip=uretici' : '/kayit'}
            className="font-bold text-brand-primary hover:text-brand-primary-hover"
          >
            Ücretsiz Kayıt Olun
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function GirisPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-brand-primary" />
        </div>
      }
    >
      <LoginFormContent />
    </React.Suspense>
  );
}
