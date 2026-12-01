'use client';

import * as React from 'react';
import Image from 'next/image';
import { ImagePlus, Loader2, Star, Trash2, UploadCloud } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

export interface ImageUploaderProps {
  bucket: 'company-images' | 'rfq-images';
  folder?: string;
  value: string[];
  onChange: (urls: string[]) => void;
  coverUrl?: string | null;
  onCoverChange?: (url: string | null) => void;
  maxFiles?: number;
  label?: string;
  helperText?: string;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function ImageUploader({
  bucket,
  folder = 'uploads',
  value,
  onChange,
  coverUrl,
  onCoverChange,
  maxFiles = 6,
  label = 'Görseller',
  helperText = 'JPG, PNG veya WebP (Dosya başına maks. 5 MB)',
}: ImageUploaderProps) {
  const [uploading, setUploading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function handleFilesSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const remainingSlots = maxFiles - value.length;
    if (remainingSlots <= 0) {
      toast.error(`En fazla ${maxFiles} görsel yükleyebilirsiniz.`);
      return;
    }

    const filesToUpload = files.slice(0, remainingSlots);
    const invalidFile = filesToUpload.find(
      (file) =>
        !ALLOWED_TYPES.includes(file.type) || file.size > MAX_FILE_SIZE_BYTES
    );

    if (invalidFile) {
      toast.error(
        'Yalnızca 5 MB altındaki JPG, PNG, WebP veya AVIF görselleri yüklenebilir.'
      );
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.error('Görsel yüklemek için hesabınızla giriş yapmalısınız.');
        return;
      }

      const uploadedUrls: string[] = [];

      for (const file of filesToUpload) {
        const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
        const safeName = `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 9)}.${ext}`;
        const storagePath = `${user.id}/${folder}/${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from(bucket)
          .upload(storagePath, file, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          console.error('[ImageUploader] Yükleme hatası:', uploadError);
          toast.error(`"${file.name}" yüklenemedi: ${uploadError.message}`);
          continue;
        }

        const { data: publicData } = supabase.storage
          .from(bucket)
          .getPublicUrl(storagePath);

        if (publicData.publicUrl) {
          uploadedUrls.push(publicData.publicUrl);
        }
      }

      if (uploadedUrls.length > 0) {
        const nextList = [...value, ...uploadedUrls];
        onChange(nextList);

        if (onCoverChange && !coverUrl) {
          onCoverChange(uploadedUrls[0]);
        }

        toast.success(`${uploadedUrls.length} görsel başarıyla yüklendi.`);
      }
    } catch (err) {
      console.error('[ImageUploader] Beklenmeyen hata:', err);
      const isEnvMissing =
        err instanceof Error && err.message.includes('ortam değişkenleri');
      toast.error(
        isEnvMissing
          ? 'Görsel yüklemek için Supabase depolama bağlantısı yapılandırılmalıdır.'
          : 'Görsel yüklenirken beklenmeyen bir hata oluştu.'
      );
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  }

  async function handleRemove(urlToRemove: string) {
    const nextList = value.filter((url) => url !== urlToRemove);
    onChange(nextList);

    if (onCoverChange && coverUrl === urlToRemove) {
      onCoverChange(nextList[0] ?? null);
    }

    // Supabase Storage nesnesini de silmeyi dene
    try {
      const marker = `/storage/v1/object/public/${bucket}/`;
      const idx = urlToRemove.indexOf(marker);
      if (idx !== -1) {
        const storagePath = decodeURIComponent(
          urlToRemove.slice(idx + marker.length)
        );
        const supabase = createClient();
        await supabase.storage.from(bucket).remove([storagePath]);
      }
    } catch {
      // Harici (ör. seed) görsellerde storage silme hatasını yoksay
    }

    toast.success('Görsel kaldırıldı.');
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="b2b-label mb-0">{label}</label>
        <span className="text-xs font-medium text-slate-500">
          {value.length} / {maxFiles} görsel
        </span>
      </div>

      {/* Yükleme Alanı */}
      <div
        onClick={() => !uploading && value.length < maxFiles && inputRef.current?.click()}
        className={cn(
          'relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors',
          value.length >= maxFiles
            ? 'border-slate-200 bg-slate-50 cursor-not-allowed opacity-60'
            : 'border-blue-200 bg-brand-soft/40 hover:border-brand-primary hover:bg-brand-soft cursor-pointer'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ALLOWED_TYPES.join(',')}
          multiple={maxFiles > 1}
          disabled={uploading || value.length >= maxFiles}
          onChange={handleFilesSelected}
          className="hidden"
        />

        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
            <p className="text-sm font-semibold text-brand-corporate">
              Görseller yükleniyor...
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand-primary shadow-sm border border-blue-100">
              {value.length > 0 ? (
                <ImagePlus className="h-5 w-5" />
              ) : (
                <UploadCloud className="h-5 w-5" />
              )}
            </div>
            <p className="text-sm font-semibold text-brand-navy">
              Görsel seçmek için dokunun veya tıklayın
            </p>
            <p className="text-xs text-slate-500">{helperText}</p>
          </div>
        )}
      </div>

      {/* Önizleme Grid'i */}
      {value.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {value.map((url) => {
            const isCover = Boolean(onCoverChange && coverUrl === url);
            return (
              <div
                key={url}
                className={cn(
                  'group relative aspect-square overflow-hidden rounded-xl border bg-slate-100',
                  isCover ? 'border-brand-primary ring-2 ring-blue-500/20' : 'border-slate-200'
                )}
              >
                <Image
                  src={url}
                  alt="Yüklenen görsel önizleme"
                  fill
                  sizes="(max-width: 640px) 50vw, 200px"
                  className="object-cover"
                />

                {isCover && (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-brand-primary px-2 py-0.5 text-[10px] font-bold text-white shadow">
                    <Star className="h-3 w-3 fill-white" />
                    Kapak
                  </span>
                )}

                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-slate-900/80 via-slate-900/40 to-transparent p-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  {onCoverChange && !isCover ? (
                    <button
                      type="button"
                      onClick={() => {
                        onCoverChange(url);
                        toast.success('Kapak görseli güncellendi.');
                      }}
                      className="rounded-md bg-white/95 px-2 py-1 text-[11px] font-semibold text-brand-navy hover:bg-white"
                    >
                      Kapak Yap
                    </button>
                  ) : (
                    <span />
                  )}

                  <button
                    type="button"
                    onClick={() => handleRemove(url)}
                    className="rounded-md bg-red-600/90 p-1.5 text-white hover:bg-red-700"
                    aria-label="Görseli sil"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
