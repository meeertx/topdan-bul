import type { MetadataRoute } from 'next';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { MOCK_COMPANIES, MOCK_RFQS } from '@/lib/mock-data';
import { ISTANBUL_DISTRICTS } from '@/lib/constants';
import { getAppUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getAppUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/kesfet`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/talepler`, lastModified: now, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${baseUrl}/nasil-calisir`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/hakkimizda`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/kvkk`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/gizlilik-politikasi`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/cerez-politikasi`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/kullanim-kosullari`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/mesafeli-satis-sozlesmesi`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/on-bilgilendirme-formu`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/iade-politikasi`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/veri-silme-talebi`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    ...ISTANBUL_DISTRICTS.map((d) => ({
      url: `${baseUrl}/bolge/${d.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    })),
  ];

  if (!isSupabaseConfigured()) {
    const companyRoutes: MetadataRoute.Sitemap = MOCK_COMPANIES.map((c) => ({
      url: `${baseUrl}/firma/${encodeURIComponent(c.slug)}`,
      lastModified: new Date(c.updated_at),
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

    const rfqRoutes: MetadataRoute.Sitemap = MOCK_RFQS.filter(
      (r) => r.status === 'open'
    ).map((r) => ({
      url: `${baseUrl}/talepler/${r.id}`,
      lastModified: new Date(r.created_at),
      changeFrequency: 'daily',
      priority: 0.75,
    }));

    return [...staticRoutes, ...companyRoutes, ...rfqRoutes];
  }

  try {
    const supabase = createServerSupabaseClient();
    const [companiesRes, rfqsRes] = await Promise.all([
      supabase
        .from('companies')
        .select('slug, updated_at')
        .order('updated_at', { ascending: false })
        .limit(1000),
      supabase
        .from('rfq_requests')
        .select('id, created_at')
        .eq('status', 'open')
        .order('created_at', { ascending: false })
        .limit(500),
    ]);

    const companyRoutes: MetadataRoute.Sitemap = (companiesRes.data ?? []).map(
      (c) => ({
        url: `${baseUrl}/firma/${encodeURIComponent(c.slug)}`,
        lastModified: new Date(c.updated_at),
        changeFrequency: 'weekly',
        priority: 0.8,
      })
    );

    const rfqRoutes: MetadataRoute.Sitemap = (rfqsRes.data ?? []).map((r) => ({
      url: `${baseUrl}/talepler/${r.id}`,
      lastModified: new Date(r.created_at),
      changeFrequency: 'daily',
      priority: 0.75,
    }));

    return [...staticRoutes, ...companyRoutes, ...rfqRoutes];
  } catch (err) {
    console.error('[sitemap] Dinamik rota hatası:', err);
    return staticRoutes;
  }
}
