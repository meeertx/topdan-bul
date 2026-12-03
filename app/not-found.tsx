import * as React from 'react';
import Link from 'next/link';
import { Compass, FileText, Home, SearchX } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[68vh] flex items-center justify-center px-4 py-16 bg-brand-bg">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 text-center shadow-card space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-primary">
          <SearchX className="h-7 w-7" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-primary">
            Hata Kodu: 404
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-navy">
            Aradığınız Sayfa Bulunamadı
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            Bağlantı değişmiş, firma kaydı kaldırılmış veya üretim talebi
            kapatılmış olabilir. Aşağıdaki bağlantılardan devam edebilirsiniz.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
          <Link href="/" className="btn-primary w-full sm:w-auto">
            <Home className="h-4 w-4" />
            Ana Sayfa
          </Link>
          <Link href="/kesfet" className="btn-secondary w-full sm:w-auto">
            <Compass className="h-4 w-4" />
            Üreticileri Keşfet
          </Link>
          <Link href="/talepler" className="btn-secondary w-full sm:w-auto">
            <FileText className="h-4 w-4" />
            Açık Talepler
          </Link>
        </div>
      </div>
    </div>
  );
}
