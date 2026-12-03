'use client';

import * as React from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error('[TopdanBul ErrorBoundary]', error);
  }, [error]);

  return (
    <div className="min-h-[68vh] flex items-center justify-center px-4 py-16 bg-brand-bg">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 text-center shadow-card space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle className="h-7 w-7" />
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-2xl font-extrabold text-brand-navy">
            Beklenmeyen Bir Hata Oluştu
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            Sayfa yüklenirken geçici bir teknik aksaklık yaşandı. Tekrar
            deneyebilir veya ana sayfaya dönebilirsiniz.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={reset}
            className="btn-primary w-full sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" />
            Tekrar Dene
          </button>
          <Link href="/" className="btn-secondary w-full sm:w-auto">
            <Home className="h-4 w-4" />
            Ana Sayfaya Dön
          </Link>
        </div>
      </div>
    </div>
  );
}
