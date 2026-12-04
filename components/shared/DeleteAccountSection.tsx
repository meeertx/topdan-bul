'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Loader2, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { deleteMyAccountAction } from '@/actions/auth.actions';

export function DeleteAccountSection() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [confirmText, setConfirmText] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  const isConfirmed =
    confirmText.trim().toLocaleUpperCase('tr-TR') === 'SİL' ||
    confirmText.trim().toLocaleUpperCase('tr-TR') === 'SIL';

  async function handleDelete(e: React.FormEvent) {
    e.preventDefault();
    if (!isConfirmed) return;

    setBusy(true);
    try {
      const res = await deleteMyAccountAction(confirmText);
      if (!res.success) {
        toast.error(res.message);
        return;
      }
      toast.success(res.message);
      setOpen(false);
      router.push('/');
      router.refresh();
    } catch {
      toast.error('Hesap silme işlemi sırasında beklenmeyen bir hata oluştu.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      id="veri-silme"
      className="rounded-2xl border border-red-200/80 bg-white p-5 sm:p-6 shadow-card"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-base font-bold text-red-700 flex items-center gap-2">
            <Trash2 className="h-4 w-4" />
            KVKK Veri Silme &amp; Hesap Kapatma
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            6698 sayılı KVKK Madde 11 kapsamında hesabınızı, profil
            bilgilerinizi, taleplerinizi ve favorilerinizi kalıcı olarak
            silebilirsiniz.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setConfirmText('');
            setOpen(true);
          }}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs sm:text-sm font-semibold text-red-700 hover:bg-red-100 transition-colors"
        >
          <Trash2 className="h-4 w-4" />
          Hesabımı ve Verilerimi Sil
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
          onClick={() => !busy && setOpen(false)}
        >
          <form
            onSubmit={handleDelete}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-brand-navy">
                    Hesabı Kalıcı Olarak Sil
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Bu işlem geri alınamaz. Profiliniz, üretim talepleriniz,
                    teklifleriniz ve favorileriniz sistemden kalıcı olarak
                    kaldırılacaktır.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => setOpen(false)}
                aria-label="Kapat"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label htmlFor="delete-confirm-input" className="b2b-label">
                Onaylamak için aşağıya <strong className="text-red-600">SİL</strong> yazın
              </label>
              <input
                id="delete-confirm-input"
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="SİL"
                autoComplete="off"
                className="b2b-input"
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={() => setOpen(false)}
                className="btn-secondary w-full sm:w-auto text-xs sm:text-sm"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={!isConfirmed || busy}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-lg bg-red-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                Kalıcı Olarak Sil
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
