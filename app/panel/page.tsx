import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight, Factory, ShoppingBag } from 'lucide-react';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { getMockSessionProfile } from '@/lib/mock-auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Panel Seçimi',
};

export default async function PanelIndexPage() {
  if (isSupabaseConfigured()) {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect('/giris?next=/panel');
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role === 'supplier') {
      redirect('/panel/uretici');
    }

    if (profile?.role === 'buyer') {
      redirect('/panel/musteri');
    }

    // Admin kullanıcıya doğrudan üretici veya müşteri seçimi sun
  } else {
    const mockProfile = getMockSessionProfile();
    if (!mockProfile) {
      redirect('/giris?next=/panel');
    }
    if (mockProfile.role === 'supplier') {
      redirect('/panel/uretici');
    }
    redirect('/panel/musteri');
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <h1 className="font-display text-xl sm:text-2xl font-extrabold text-brand-navy">
          Görüntülemek İstediğiniz Paneli Seçin
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          TopdanBul’da Marka / Müşteri ve Üretici / Toptancı panelleri tamamen
          ayrı çalışır.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Link
          href="/panel/musteri"
          className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-card-hover flex flex-col justify-between"
        >
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand-primary border border-brand-soft-border group-hover:bg-brand-primary group-hover:text-white transition-colors">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-brand-navy">
              Müşteri &amp; Marka Paneli
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">
              Üretim talepleri açın, atölyelerden gelen fiyat ve termin
              tekliflerini karşılaştırın ve favori üreticilerinizi yönetin.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand-primary">
            Müşteri Paneline Git
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>

        <Link
          href="/panel/uretici"
          className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-card-hover flex flex-col justify-between"
        >
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand-primary border border-brand-soft-border group-hover:bg-brand-primary group-hover:text-white transition-colors">
              <Factory className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-brand-navy">
              Üretici &amp; Toptancı Paneli
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">
              Mağaza ve atölye vitrininizi yönetin, WhatsApp tıklamalarınızı
              izleyin ve açık üretim taleplerine teklif gönderin.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand-primary">
            Üretici Paneline Git
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </div>
    </div>
  );
}
