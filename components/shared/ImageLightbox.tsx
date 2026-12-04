'use client';

import * as React from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ImageLightboxGalleryProps {
  images: string[];
  altPrefix: string;
  aspectClass?: string;
  gridClass?: string;
}

export function ImageLightboxGallery({
  images,
  altPrefix,
  aspectClass = 'aspect-[4/3]',
  gridClass = 'grid-cols-2 sm:grid-cols-3',
}: ImageLightboxGalleryProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (activeIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setActiveIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % images.length
        );
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + images.length) % images.length
        );
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, images.length]);

  if (images.length === 0) return null;

  return (
    <>
      <div className={cn('grid gap-3', gridClass)}>
        {images.map((url, idx) => (
          <button
            key={`${url}-${idx}`}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className={cn(
              'relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 group text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary',
              aspectClass
            )}
            aria-label={`${altPrefix} ${idx + 1} büyüt`}
          >
            <Image
              src={url}
              alt={`${altPrefix} ${idx + 1}`}
              fill
              sizes="(max-width: 640px) 50vw, 280px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <span className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900/65 text-white opacity-0 transition-opacity group-hover:opacity-100">
              <Expand className="h-3.5 w-3.5" />
            </span>
          </button>
        ))}
      </div>

      {activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-sm p-3 sm:p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Görsel Önizleme"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="mb-3 flex w-full max-w-4xl items-center justify-between gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="truncate text-xs font-semibold text-slate-300">
              {activeIndex + 1} / {images.length} — {altPrefix}
            </p>
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Kapat"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25"
            >
              <X className="h-4 w-4" />
              Kapat
            </button>
          </div>

          <div
            className="relative flex w-full max-w-4xl items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {images.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    (activeIndex - 1 + images.length) % images.length
                  )
                }
                aria-label="Önceki görsel"
                className="absolute left-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/35 transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <div className="relative h-[62dvh] sm:h-[72dvh] w-full overflow-hidden rounded-2xl bg-slate-900">
              <Image
                src={images[activeIndex]}
                alt={`${altPrefix} ${activeIndex + 1}`}
                fill
                sizes="92vw"
                className="object-contain"
                priority
              />
            </div>

            {images.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex + 1) % images.length)
                }
                aria-label="Sonraki görsel"
                className="absolute right-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/35 transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
