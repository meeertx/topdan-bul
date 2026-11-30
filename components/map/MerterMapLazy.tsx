'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';
import type { MerterMapProps } from '@/components/map/MerterMap';

const DynamicMerterMap = dynamic(
  () => import('@/components/map/MerterMap').then((mod) => mod.MerterMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[340px] w-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-brand-soft/80 text-brand-corporate">
        <Loader2 className="h-7 w-7 animate-spin text-brand-primary" />
        <span className="mt-2 text-xs font-semibold">
          Merter Haritası Hazırlanıyor...
        </span>
      </div>
    ),
  }
);

export function MerterMapLazy(props: MerterMapProps) {
  return <DynamicMerterMap {...props} />;
}
