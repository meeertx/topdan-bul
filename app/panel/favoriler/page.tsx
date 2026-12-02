import * as React from 'react';
import type { Metadata } from 'next';
import { Heart } from 'lucide-react';
import { CompanyCard } from '@/components/company/CompanyCard';
import { EmptyState } from '@/components/shared/EmptyState';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { getCachedAuthUser } from '@/lib/supabase/auth-cache';
import { getMockFavoriteIds } from '@/lib/mock-auth';
import { MOCK_COMPANIES } from '@/lib/mock-data';
import type { CompanyWithSpecialties, FavoriteWithCompany } from '@/types/database';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Favori Tedarikçilerim',
};

export default async function FavorilerPage() {
  let companies: CompanyWithSpecialties[] = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = createServerSupabaseClient();
      const user = await getCachedAuthUser();

      if (user) {
        const { data } = await supabase
          .from('favorites')
          .select('*, company:companies(*, company_specialties(*))')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        const rows = (data as unknown as FavoriteWithCompany[] | null) ?? [];
        companies = rows
          .map((row) => row.company)
          .filter((c): c is CompanyWithSpecialties => Boolean(c));
      }
    } catch (err) {
      console.error('[FavorilerPage] Hata:', err);
    }
  } else {
    const mockFavIds = getMockFavoriteIds();
    companies = MOCK_COMPANIES.filter((c) => mockFavIds.has(c.id));
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card">
        <h1 className="font-display text-xl sm:text-2xl font-extrabold text-brand-navy flex items-center gap-2">
          <Heart className="h-6 w-6 text-red-500 fill-red-500/15" />
          Favori Tedarikçilerim
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Kaydettiğiniz atölye, toptancı ve kumaş tedarikçilerine buradan hızla
          ulaşabilirsiniz ({companies.length} firma).
        </p>
      </div>

      {companies.length === 0 ? (
        <EmptyState
          title="Favori Listeniz Henüz Boş"
          description="Keşfet sayfasında beğendiğiniz üreticilerin kartlarındaki kalp ikonuna dokunarak tedarikçi listenizi oluşturabilirsiniz."
          actionLabel="Üreticileri Keşfet"
          actionHref="/kesfet"
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {companies.map((company) => (
            <CompanyCard
              key={company.id}
              company={company}
              isFavorited
              isAuthenticated
            />
          ))}
        </div>
      )}
    </div>
  );
}
