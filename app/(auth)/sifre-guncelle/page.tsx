'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { updatePasswordAction } from '@/actions/auth.actions';
import {
  updatePasswordSchema,
  type UpdatePasswordInput,
} from '@/lib/validations';

export default function SifreGuncellePage() {
  const router = useRouter();
  const [updated, setUpdated] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdatePasswordInput>({
    resolver: zodResolver(updatePasswordSchema),
    defaultValues: {
      password: '',
      confirm_password: '',
    },
  });

  async function onSubmit(data: UpdatePasswordInput) {
    try {
      const res = await updatePasswordAction(data);
      if (!res.success) {
        toast.error(res.message);
        return;
      }
      toast.success(res.message);
      setUpdated(true);
      setTimeout(() => {
        router.push('/giris');
      }, 1500);
    } catch {
      toast.error('Şifre güncellenirken beklenmeyen bir hata oluştu.');
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-brand-bg px-4 py-12 sm:py-16 flex items-center justify-center">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-block">
            <BrandLogo size="lg" variant="light" />
          </Link>
          <h1 className="mt-5 font-display text-2xl font-bold text-brand-navy">
            Yeni Şifre Belirleyin
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Hesabınız için en az 6 karakterden oluşan güvenli bir şifre girin.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card">
          {updated ? (
            <div className="text-center space-y-4 py-2">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="font-display text-lg font-bold text-brand-navy">
                Şifreniz Güncellendi
              </h2>
              <p className="text-sm text-slate-600">
                Giriş sayfasına yönlendiriliyorsunuz...
              </p>
              <Link href="/giris" className="btn-primary w-full">
                Hemen Giriş Yap
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-5"
              noValidate
            >
              <div>
                <label htmlFor="new-password" className="b2b-label">
                  Yeni Şifre
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="new-password"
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

              <div>
                <label htmlFor="confirm-password" className="b2b-label">
                  Yeni Şifre (Tekrar)
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Şifrenizi tekrar girin"
                    {...register('confirm_password')}
                    className="b2b-input pl-10"
                  />
                </div>
                {errors.confirm_password && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.confirm_password.message}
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
                    Kaydediliyor...
                  </>
                ) : (
                  'Şifremi Güncelle'
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
