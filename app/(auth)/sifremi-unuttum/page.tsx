'use client';

import * as React from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Mail,
  Send,
} from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { requestPasswordResetAction } from '@/actions/auth.actions';
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from '@/lib/validations';

export default function SifremiUnuttumPage() {
  const [submittedEmail, setSubmittedEmail] = React.useState<string | null>(
    null
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  async function onSubmit(data: ForgotPasswordInput) {
    try {
      const res = await requestPasswordResetAction(data);
      if (!res.success) {
        toast.error(res.message);
        return;
      }
      toast.success(res.message);
      setSubmittedEmail(data.email);
    } catch {
      toast.error('İşlem sırasında beklenmeyen bir hata oluştu.');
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
            Şifrenizi mi Unuttunuz?
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Kayıtlı e-posta adresinizi girin, size güvenli bir şifre sıfırlama
            bağlantısı gönderelim.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card">
          {submittedEmail ? (
            <div className="text-center space-y-4 py-2">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="font-display text-lg font-bold text-brand-navy">
                E-Posta Gönderildi
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                <strong>{submittedEmail}</strong> adresine şifre sıfırlama
                talimatlarını ilettik. Gelen kutunuzu ve gerekirse spam
                klasörünü kontrol edin.
              </p>
              <Link href="/giris" className="btn-primary w-full">
                Giriş Sayfasına Dön
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-5"
              noValidate
            >
              <div>
                <label htmlFor="reset-email" className="b2b-label">
                  Kayıtlı E-Posta Adresi
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    placeholder="ornek@firmaniz.com"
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

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full py-3 text-sm"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Gönderiliyor...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Sıfırlama Bağlantısı Gönder
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-sm text-slate-600">
          <Link
            href="/giris"
            className="inline-flex items-center gap-1.5 font-semibold text-brand-primary hover:text-brand-primary-hover"
          >
            <ArrowLeft className="h-4 w-4" />
            Giriş ekranına dön
          </Link>
        </p>
      </div>
    </div>
  );
}
