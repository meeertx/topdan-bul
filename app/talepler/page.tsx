import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { FilePlus2, Filter, Search } from 'lucide-react';
import { RfqCard } from '@/components/rfq/RfqCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { Pagination } from '@/components/shared/Pagination';
import { SortSelect, type SortOption } from '@/components/shared/SortSelect';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { MOCK_RFQS } from '@/lib/mock-data';
import {
  MAIN_CATEGORIES,
  REQUEST_TYPE_LABEL_MAP,
  REQUEST_TYPES,
} from '@/lib/constants';
import type { RequestType, RfqWithMeta } from '@/types/database';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Açık Üretim Talepleri Pazarı (RFQ)',
  description:
    'Giyim markaları ve butiklerin açtığı güncel fason üretim, hazır toptan ve kumaş tedarik taleplerini inceleyin, doğrudan fiyat teklifi verin.',
  alternates: {
    canonical: '/talepler',
  },
};

interface TaleplerPageProps {
  searchParams: {
    q?: string;
    type?: string;
    category?: string;
    sort?: string;
    page?: string;
  };
}

const VALID_REQUEST_TYPES: readonly RequestType[] = [
  'fason_uretim',
  'hazir_toptan',
  'kumas_tedarik',
];

type RfqSortKey = 'newest' | 'quantity_desc' | 'budget_desc' | 'offers_asc';

const RFQ_SORT_OPTIONS: readonly SortOption[] = [
  { value: 'newest', label: 'En Yeni Talepler' },
  { value: 'quantity_desc', label: 'En Yüksek Adet' },
  { value: 'budget_desc', label: 'En Yüksek Hedef Fiyat' },
  { value: 'offers_asc', label: 'En Az Teklif Alan' },
];

const PAGE_SIZE = 10;

function parseSortKey(raw?: string): RfqSortKey {
  if (
    raw === 'quantity_desc' ||
    raw === 'budget_desc' ||
    raw === 'offers_asc'
  ) {
    return raw;
  }
  return 'newest';
}

function sortRfqs(list: RfqWithMeta[], sortKey: RfqSortKey): RfqWithMeta[] {
  const copy = [...list];
  switch (sortKey) {
    case 'quantity_desc':
      return copy.sort((a, b) => b.quantity - a.quantity);
    case 'budget_desc':
      return copy.sort(
        (a, b) => (b.target_unit_price ?? 0) - (a.target_unit_price ?? 0)
      );
    case 'offers_asc':
      return copy.sort((a, b) => (a.offers_count ?? 0) - (b.offers_count ?? 0));
    default:
      return copy.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
  }
}

function buildTaleplerUrl(
  searchParams: TaleplerPageProps['searchParams'],
  page: number
): string {
  const params = new URLSearchParams();
  if (searchParams.q) params.set('q', searchParams.q);
  if (searchParams.type) params.set('type', searchParams.type);
  if (searchParams.category) params.set('category', searchParams.category);
  if (searchParams.sort) params.set('sort', searchParams.sort);
  if (page > 1) params.set('page', String(page));
  const qs = params.toString();
  return qs ? `/talepler?${qs}` : '/talepler';
}

export default async function TaleplerPage({ searchParams }: TaleplerPageProps) {
  const q = searchParams.q?.trim().toLocaleLowerCase('tr-TR') ?? '';
  const typeFilter = VALID_REQUEST_TYPES.includes(
    searchParams.type as RequestType
  )
    ? (searchParams.type as RequestType)
    : undefined;
  const categoryFilter = searchParams.category?.trim() ?? '';
  const sortKey = parseSortKey(searchParams.sort);
  const rawPage = Number(searchParams.page ?? '1');
  const requestedPage =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  let allRfqs: RfqWithMeta[] = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = createServerSupabaseClient();

      let query = supabase
        .from('rfq_requests')
        .select('*, rfq_offers(count)')
        .eq('status', 'open')
        .order('created_at', { ascending: false })
        .limit(300);

      if (typeFilter) {
        query = query.eq('request_type', typeFilter);
      }
      if (categoryFilter) {
        query = query.eq('main_category', categoryFilter);
      }

      const { data } = await query;
      type RawRfqRow = Omit<RfqWithMeta, 'buyer'> & {
        rfq_offers?: Array<{ count: number }>;
      };

      const rawRows = (data as unknown as RawRfqRow[] | null) ?? [];
      const buyerIds = Array.from(new Set(rawRows.map((row) => row.buyer_id)));
      const rfqIds = rawRows.map((row) => row.id);
      const buyerMap = new Map<
        string,
        { id: string; full_name: string; company_name: string | null }
      >();
      const offerCountMap = new Map<string, number>();

      const [buyerRes, offerRowsRes] = await Promise.all([
        buyerIds.length > 0
          ? supabase
              .from('public_profiles')
              .select('id, full_name, company_name')
              .in('id', buyerIds)
          : Promise.resolve({ data: null }),
        rfqIds.length > 0 && process.env.SUPABASE_SERVICE_ROLE_KEY
          ? createAdminSupabaseClient()
              .from('rfq_offers')
              .select('request_id')
              .in('request_id', rfqIds)
          : Promise.resolve({ data: null }),
      ]);

      for (const bp of buyerRes.data ?? []) {
        buyerMap.set(bp.id, {
          id: bp.id,
          full_name: bp.full_name,
          company_name: bp.company_name,
        });
      }

      if (offerRowsRes.data) {
        for (const row of offerRowsRes.data) {
          offerCountMap.set(
            row.request_id,
            (offerCountMap.get(row.request_id) ?? 0) + 1
          );
        }
      }

      let list: RfqWithMeta[] = rawRows.map((row) => ({
        ...row,
        buyer: buyerMap.get(row.buyer_id) ?? null,
        offers_count: offerRowsRes.data
          ? offerCountMap.get(row.id) ?? 0
          : row.rfq_offers?.[0]?.count ?? 0,
      }));

      if (q) {
        list = list.filter((item) => {
          const text = [
            item.title,
            item.description,
            item.fabric_specs ?? '',
            item.main_category,
          ]
            .join(' ')
            .toLocaleLowerCase('tr-TR');
          return text.includes(q);
        });
      }

      allRfqs = sortRfqs(list, sortKey);
    } catch (err) {
      console.error('[TaleplerPage] Veri çekme hatası:', err);
    }
  } else {
    let list = [...MOCK_RFQS];
    if (typeFilter) list = list.filter((item) => item.request_type === typeFilter);
    if (categoryFilter) {
      list = list.filter((item) => item.main_category === categoryFilter);
    }
    if (q) {
      list = list.filter((item) => {
        const text = [
          item.title,
          item.description,
          item.fabric_specs ?? '',
          item.main_category,
        ]
          .join(' ')
          .toLocaleLowerCase('tr-TR');
        return text.includes(q);
      });
    }
    allRfqs = sortRfqs(list, sortKey);
  }

  const totalCount = allRfqs.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);
  const paginatedRfqs = allRfqs.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const hasActiveFilters = Boolean(q || typeFilter || categoryFilter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Başlık + Sıralama + Yeni Talep */}
      <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
            Üreticiler İçin Canlı Fırsatlar
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-brand-navy">
            Açık Üretim &amp; Tedarik Talepleri
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Şu an {totalCount} aktif talep üreticilerden fiyat ve termin
            teklifi bekliyor.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
          <React.Suspense fallback={null}>
            <SortSelect
              options={RFQ_SORT_OPTIONS}
              currentValue={sortKey}
              ariaLabel="Talepleri sırala"
            />
          </React.Suspense>

          <Link href="/talep-olustur" className="btn-primary">
            <FilePlus2 className="h-4 w-4" />
            Yeni Talep Oluştur
          </Link>
        </div>
      </div>

      {/* Filtre Çubuğu */}
      <form
        method="GET"
        action="/talepler"
        className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-card"
      >
        {sortKey !== 'newest' && (
          <input type="hidden" name="sort" value={sortKey} />
        )}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="rfq-q"
              type="text"
              name="q"
              aria-label="Talep ara"
              defaultValue={searchParams.q ?? ''}
              placeholder="Hoodie, keten takım, 24/1 süprem, denim..."
              className="b2b-input pl-10"
            />
          </div>

          <div className="sm:col-span-1 lg:col-span-3">
            <select
              id="rfq-type"
              name="type"
              defaultValue={typeFilter ?? ''}
              aria-label="Talep Tipi"
              className="b2b-input"
            >
              <option value="">Tüm Talep Tipleri</option>
              {REQUEST_TYPES.map((rt) => (
                <option key={rt.value} value={rt.value}>
                  {rt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-1 lg:col-span-3">
            <select
              id="rfq-category"
              name="category"
              defaultValue={categoryFilter}
              aria-label="Kategori"
              className="b2b-input"
            >
              <option value="">Tüm Kategoriler</option>
              {MAIN_CATEGORIES.map((cat) => (
                <option key={cat.slug} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <button
              type="submit"
              aria-label="Talepleri filtrele"
              title="Talepleri filtrele"
              className="btn-primary w-full h-full"
            >
              <Filter className="h-4 w-4" />
              <span className="lg:hidden">Filtrele</span>
            </button>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500">Aktif Filtreler:</span>
            {searchParams.q && (
              <span className="rounded-full bg-brand-soft px-2.5 py-0.5 font-semibold text-brand-corporate">
                Arama: &ldquo;{searchParams.q}&rdquo;
              </span>
            )}
            {typeFilter && (
              <span className="rounded-full bg-brand-soft px-2.5 py-0.5 font-semibold text-brand-corporate">
                {REQUEST_TYPE_LABEL_MAP[typeFilter]}
              </span>
            )}
            {categoryFilter && (
              <span className="rounded-full bg-brand-soft px-2.5 py-0.5 font-semibold text-brand-corporate">
                {categoryFilter}
              </span>
            )}
            <Link
              href="/talepler"
              className="ml-1 font-bold text-red-600 hover:underline"
            >
              Temizle
            </Link>
          </div>
        )}
      </form>

      {/* Talep Listesi */}
      {totalCount === 0 ? (
        <EmptyState
          title="Bu Kriterlerde Açık Talep Bulunamadı"
          description="Filtreleri sıfırlayarak tüm açık talepleri görebilir veya marka sahibiyseniz yeni bir üretim talebi açabilirsiniz."
          actionLabel="Tüm Talepleri Göster"
          actionHref="/talepler"
          secondaryActionLabel="Yeni Talep Oluştur"
          secondaryActionHref="/talep-olustur"
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {paginatedRfqs.map((rfq) => (
              <RfqCard key={rfq.id} rfq={rfq} />
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalCount}
            pageSize={PAGE_SIZE}
            buildPageHref={(p) => buildTaleplerUrl(searchParams, p)}
          />
        </>
      )}
    </div>
  );
}
