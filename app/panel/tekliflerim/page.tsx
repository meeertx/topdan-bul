import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Send } from 'lucide-react';
import { SupplierOffersList } from '@/components/rfq/SupplierOffersList';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { getCachedAuthUser } from '@/lib/supabase/auth-cache';
import { MOCK_SUPPLIER_OFFERS } from '@/lib/mock-data';
import type { OfferWithRequest } from '@/types/database';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Verdiğim Teklifler',
};

export default async function TekliflerimPage() {
  let offers: OfferWithRequest[] = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = createServerSupabaseClient();
      const user = await getCachedAuthUser();

      if (user) {
        const { data } = await supabase
          .from('rfq_offers')
          .select(
            '*, request:rfq_requests(id, title, request_type, main_category, quantity, target_unit_price, deadline_text, status, created_at), company:companies(id, name, slug)'
          )
          .eq('supplier_id', user.id)
          .order('created_at', { ascending: false });

        offers = (data as unknown as OfferWithRequest[] | null) ?? [];
      }
    } catch (err) {
      console.error('[TekliflerimPage] Hata:', err);
    }
  } else {
    offers = MOCK_SUPPLIER_OFFERS;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-brand-navy flex items-center gap-2">
            <Send className="h-6 w-6 text-brand-primary" />
            Verdiğim Teklifler
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Üretim taleplerine firmanız adına gönderdiğiniz tüm fiyat ve termin
            tekliflerinin durumunu buradan izleyin.
          </p>
        </div>

        <Link href="/talepler" className="btn-primary shrink-0 text-xs sm:text-sm">
          Açık Talepleri İncele
        </Link>
      </div>

      <SupplierOffersList initialOffers={offers} />
    </div>
  );
}
