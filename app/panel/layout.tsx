import * as React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { PanelSidebar } from '@/components/layout/PanelSidebar';
import {
  getCachedAuthUser,
  getCachedProfile,
} from '@/lib/supabase/auth-cache';
import { isSupabaseConfigured } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const configured = isSupabaseConfigured();
  const profile = await getCachedProfile();

  if (configured) {
    const user = await getCachedAuthUser();
    if (!user) {
      redirect('/giris?next=/panel');
    }
  } else if (!profile) {
    redirect('/giris?next=/panel');
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <PanelSidebar
          fullName={profile?.full_name ?? 'TopdanBul Hesabı'}
          subtitle={
            profile?.company_name ||
            profile?.email ||
            'İstanbul Tekstil B2B Paneli'
          }
          role={profile?.role ?? 'buyer'}
          isAuthenticated={Boolean(profile)}
        />

        {/* Ana Panel İçeriği */}
        <div className="flex-1 w-full min-w-0">{children}</div>
      </div>
    </div>
  );
}
