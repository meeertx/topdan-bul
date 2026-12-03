import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { LayoutGrid, Map as MapIcon, SlidersHorizontal } from 'lucide-react';
import { FilterSidebar } from '@/components/company/FilterSidebar';
import { CompanyCard } from '@/components/company/CompanyCard';
import { MerterMapLazy } from '@/components/map/MerterMapLazy';
import { EmptyState } from '@/components/shared/EmptyState';
import { Pagination } from '@/components/shared/Pagination';
import { SortSelect, type SortOption } from '@/components/shared/SortSelect';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { getCachedAuthUser } from '@/lib/supabase/auth-cache';
import {
  getMockFavoriteIds,
  getMockSessionProfile,
} from '@/lib/mock-auth';
import { MOCK_COMPANIES } from '@/lib/mock-data';
import { COMPANY_TYPE_LABEL_MAP } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { CompanyType, CompanyWithSpecialties } from '@/types/database';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Üretici ve Toptancı Keşfet',
  description:
    'İstanbul Merter, Güngören, Zeytinburnu, Laleli ve Osmanbey fason atölyelerini, toptancıları ve kumaş tedarikçilerini MOQ, kategori ve harita ile filtreleyin.',
};

interface KesfetPageProps {
  searchParams: {
    q?: string;
    type?: string;
    category?: string;
    district?: string;
    maxMoq?: string;
    verified?: string;
    view?: string;
    sort?: string;
    page?: string;
  };
}

const VALID_COMPANY_TYPES: readonly CompanyType[] = [
  'fason_atolye',
  'toptanci',
  'kumas_tedarikci',
  'baski_nakis',
];

type CompanySortKey =
  | 'featured'
  | 'moq_asc'
  | 'lead_asc'
  | 'views_desc'
  | 'newest';

const COMPANY_SORT_OPTIONS: readonly SortOption[] = [
  { value: 'featured', label: 'Öne Çıkanlar' },
  { value: 'moq_asc', label: 'En Düşük MOQ' },
  { value: 'lead_asc', label: 'En Hızlı Termin' },
  { value: 'views_desc', label: 'En Çok İncelenen' },
  { value: 'newest', label: 'En Yeni Eklenen' },
];

const PAGE_SIZE = 12;

function parseSortKey(raw?: string): CompanySortKey {
  if (
    raw === 'moq_asc' ||
    raw === 'lead_asc' ||
    raw === 'views_desc' ||
    raw === 'newest'
  ) {
    return raw;
  }
  return 'featured';
}

function sortCompanies(
  list: CompanyWithSpecialties[],
  sortKey: CompanySortKey
): CompanyWithSpecialties[] {
  const copy = [...list];
  switch (sortKey) {
    case 'moq_asc':
      return copy.sort((a, b) => a.min_order_qty - b.min_order_qty);
    case 'lead_asc':
      return copy.sort((a, b) => a.lead_time_days - b.lead_time_days);
    case 'views_desc':
      return copy.sort((a, b) => b.view_count - a.view_count);
    case 'newest':
      return copy.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    default:
      return copy.sort((a, b) => {
        if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
        if (a.is_verified !== b.is_verified) return a.is_verified ? -1 : 1;
        return b.view_count - a.view_count;
      });
  }
}

function buildKesfetUrl(
  searchParams: KesfetPageProps['searchParams'],
  overrides: { view?: 'list' | 'map'; page?: number } = {}
): string {
  const params = new URLSearchParams();
  if (searchParams.q) params.set('q', searchParams.q);
  if (searchParams.type) params.set('type', searchParams.type);
  if (searchParams.category) params.set('category', searchParams.category);
  if (searchParams.district) params.set('district', searchParams.district);
  if (searchParams.maxMoq) params.set('maxMoq', searchParams.maxMoq);
  if (searchParams.verified) params.set('verified', searchParams.verified);
  if (searchParams.sort) params.set('sort', searchParams.sort);

  const nextView =
    overrides.view ?? (searchParams.view === 'map' ? 'map' : 'list');
  if (nextView === 'map') params.set('view', 'map');

  const nextPage = overrides.page;
  if (nextPage && nextPage > 1) params.set('page', String(nextPage));

  const qs = params.toString();
  return qs ? `/kesfet?${qs}` : '/kesfet';
}

export default async function KesfetPage({ searchParams }: KesfetPageProps) {
  const viewMode: 'list' | 'map' =
    searchParams.view === 'map' ? 'map' : 'list';
  const queryText = searchParams.q?.trim().toLocaleLowerCase('tr-TR') ?? '';
  const typeFilter = VALID_COMPANY_TYPES.includes(
    searchParams.type as CompanyType
  )
    ? (searchParams.type as CompanyType)
    : undefined;
  const categoryFilter = searchParams.category?.trim() ?? '';
  const districtFilter = searchParams.district?.trim() ?? '';
  const maxMoqFilter = Number(searchParams.maxMoq ?? '0');
  const verifiedOnly = searchParams.verified === 'true';
  const sortKey = parseSortKey(searchParams.sort);
  const rawPage = Number(searchParams.page ?? '1');
  const requestedPage =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  let allFilteredCompanies: CompanyWithSpecialties[] = [];
  const favoriteIds = new Set<string>();
  let isAuthenticated = false;

  if (isSupabaseConfigured()) {
    try {
      const supabase = createServerSupabaseClient();
      const user = await getCachedAuthUser();
      isAuthenticated = Boolean(user);

      let query = supabase
        .from('companies')
        .select('*, company_specialties(*)');

      if (sortKey === 'moq_asc') {
        query = query.order('min_order_qty', { ascending: true });
      } else if (sortKey === 'lead_asc') {
        query = query.order('lead_time_days', { ascending: true });
      } else if (sortKey === 'views_desc') {
        query = query.order('view_count', { ascending: false });
      } else if (sortKey === 'newest') {
        query = query.order('created_at', { ascending: false });
      } else {
        query = query
          .order('is_featured', { ascending: false })
          .order('is_verified', { ascending: false })
          .order('view_count', { ascending: false });
      }

      if (typeFilter) {
        query = query.eq('company_type', typeFilter);
      }
      if (districtFilter) {
        query = query.eq('district', districtFilter);
      }
      if (maxMoqFilter > 0 && !Number.isNaN(maxMoqFilter)) {
        query = query.lte('min_order_qty', maxMoqFilter);
      }
      if (verifiedOnly) {
        query = query.eq('is_verified', true);
      }

      const [companiesRes, favRes] = await Promise.all([
        query.limit(500),
        user
          ? supabase
              .from('favorites')
              .select('company_id')
              .eq('user_id', user.id)
          : Promise.resolve({ data: [] as Array<{ company_id: string }> }),
      ]);

      let fetched =
        (companiesRes.data as CompanyWithSpecialties[] | null) ?? [];

      if (categoryFilter) {
        fetched = fetched.filter((c) =>
          c.company_specialties.some(
            (spec) =>
              spec.main_category.toLocaleLowerCase('tr-TR') ===
              categoryFilter.toLocaleLowerCase('tr-TR')
          )
        );
      }

      if (queryText) {
        fetched = fetched.filter((c) => {
          const haystack = [
            c.name,
            c.description ?? '',
            c.district,
            c.neighborhood ?? '',
            ...c.company_specialties.flatMap((s) => [
              s.main_category,
              ...s.sub_tags,
              ...s.fabric_types,
            ]),
          ]
            .join(' ')
            .toLocaleLowerCase('tr-TR');
          return haystack.includes(queryText);
        });
      }

      allFilteredCompanies = fetched;
      for (const fav of favRes.data ?? []) {
        favoriteIds.add(fav.company_id);
      }
    } catch (err) {
      console.error('[KesfetPage] Veri çekme hatası:', err);
    }
  } else {
    const mockUser = getMockSessionProfile();
    isAuthenticated = Boolean(mockUser);
    if (mockUser) {
      for (const favId of getMockFavoriteIds()) {
        favoriteIds.add(favId);
      }
    }

    let list = [...MOCK_COMPANIES];
    if (typeFilter) list = list.filter((c) => c.company_type === typeFilter);
    if (districtFilter) list = list.filter((c) => c.district === districtFilter);
    if (maxMoqFilter > 0 && !Number.isNaN(maxMoqFilter)) {
      list = list.filter((c) => c.min_order_qty <= maxMoqFilter);
    }
    if (verifiedOnly) list = list.filter((c) => c.is_verified);
    if (categoryFilter) {
      list = list.filter((c) =>
        c.company_specialties.some(
          (spec) =>
            spec.main_category.toLocaleLowerCase('tr-TR') ===
            categoryFilter.toLocaleLowerCase('tr-TR')
        )
      );
    }
    if (queryText) {
      list = list.filter((c) => {
        const haystack = [
          c.name,
          c.description ?? '',
          c.district,
          c.neighborhood ?? '',
          ...c.company_specialties.flatMap((s) => [
            s.main_category,
            ...s.sub_tags,
            ...s.fabric_types,
          ]),
        ]
          .join(' ')
          .toLocaleLowerCase('tr-TR');
        return haystack.includes(queryText);
      });
    }
    allFilteredCompanies = sortCompanies(list, sortKey);
  }

  const totalCount = allFilteredCompanies.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);
  const paginatedCompanies = allFilteredCompanies.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const activeBadges: string[] = [];
  if (queryText) activeBadges.push(`Arama: "${searchParams.q}"`);
  if (typeFilter) activeBadges.push(COMPANY_TYPE_LABEL_MAP[typeFilter]);
  if (categoryFilter) activeBadges.push(categoryFilter);
  if (districtFilter) activeBadges.push(districtFilter);
  if (maxMoqFilter > 0) activeBadges.push(`Max ${maxMoqFilter} Adet`);
  if (verifiedOnly) activeBadges.push('Sadece Onaylı');

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Üst Başlık, Sıralama ve Liste/Harita Değiştirici */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
            B2B Tekstil Rehberi
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-brand-navy">
            Üretici, Atölye ve Toptancı Keşfet
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {totalCount} tekstil firması listeleniyor
            {districtFilter ? ` • ${districtFilter}` : ' • İstanbul Geneli'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
          <React.Suspense fallback={null}>
            <SortSelect
              options={COMPANY_SORT_OPTIONS}
              currentValue={sortKey}
              ariaLabel="Firmaları sırala"
            />
          </React.Suspense>

          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            <Link
              href={buildKesfetUrl(searchParams, { view: 'list', page: 1 })}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors',
                viewMode === 'list'
                  ? 'bg-brand-primary text-white shadow-sm'
                  : 'text-slate-600 hover:text-brand-navy'
              )}
            >
              <LayoutGrid className="h-4 w-4" />
              <span>Liste</span>
            </Link>
            <Link
              href={buildKesfetUrl(searchParams, { view: 'map', page: 1 })}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors',
                viewMode === 'map'
                  ? 'bg-brand-primary text-white shadow-sm'
                  : 'text-slate-600 hover:text-brand-navy'
              )}
            >
              <MapIcon className="h-4 w-4" />
              <span>Merter Haritası</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Aktif Filtre Özeti */}
      {activeBadges.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Aktif Filtreler:
          </span>
          {activeBadges.map((badge) => (
            <span
              key={badge}
              className="rounded-full bg-brand-soft border border-brand-soft-border px-3 py-1 text-xs font-semibold text-brand-corporate"
            >
              {badge}
            </span>
          ))}
          <Link
            href="/kesfet"
            className="text-xs font-bold text-red-600 hover:underline ml-1"
          >
            Tümünü Temizle
          </Link>
        </div>
      )}

      {/* Ana Yerleşim: Sol Filtre + Sağ Liste/Harita */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <React.Suspense
          fallback={
            <div className="hidden lg:block w-72 h-96 rounded-2xl bg-slate-100 animate-pulse" />
          }
        >
          <FilterSidebar totalResults={totalCount} />
        </React.Suspense>

        <div className="flex-1 w-full min-w-0">
          {totalCount === 0 ? (
            <EmptyState
              title="Filtrelerinize Uygun Üretici Bulunamadı"
              description="Farklı bir kategori, daha esnek bir MOQ limiti seçebilir veya doğrudan Üretim Talebi (RFQ) açarak atölyelerin size teklif vermesini sağlayabilirsiniz."
              actionLabel="Filtreleri Temizle"
              actionHref="/kesfet"
              secondaryActionLabel="Üretim Talebi (RFQ) Aç"
              secondaryActionHref="/talep-olustur"
            />
          ) : viewMode === 'map' ? (
            <div className="space-y-6">
              <MerterMapLazy
                companies={allFilteredCompanies}
                heightClass="h-[540px]"
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {paginatedCompanies.slice(0, 6).map((company) => (
                  <CompanyCard
                    key={company.id}
                    company={company}
                    isFavorited={favoriteIds.has(company.id)}
                    isAuthenticated={isAuthenticated}
                  />
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {paginatedCompanies.map((company, idx) => (
                  <CompanyCard
                    key={company.id}
                    company={company}
                    isFavorited={favoriteIds.has(company.id)}
                    isAuthenticated={isAuthenticated}
                    priority={idx < 3}
                  />
                ))}
              </div>

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalCount}
                pageSize={PAGE_SIZE}
                buildPageHref={(p) =>
                  buildKesfetUrl(searchParams, { view: 'list', page: p })
                }
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
