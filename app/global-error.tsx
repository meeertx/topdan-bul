'use client';

import * as React from 'react';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="tr">
      <body className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-6 font-sans">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-4">
          <h1 className="text-xl font-extrabold text-slate-900">
            Sistem Geçici Olarak Yanıt Veremiyor
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            Sayfa işlenirken kritik bir hata oluştu. Lütfen sayfayı yenileyin
            veya birkaç saniye sonra tekrar deneyin.
          </p>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Sayfayı Yenile
          </button>
        </div>
      </body>
    </html>
  );
}
