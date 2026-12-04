'use client';

import * as React from 'react';
import Link from 'next/link';
import { Cookie, Settings2, ShieldCheck, X } from 'lucide-react';

const STORAGE_KEY = 'topdanbul_cookie_consent_v1';

interface CookiePreferences {
  necessary: true;
  functional: boolean;
  updatedAt: string;
}

function saveConsent(functional: boolean) {
  const payload: CookiePreferences = {
    necessary: true,
    functional,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // localStorage erişilemezse yalnızca çerez yaz
  }
  const value = functional ? 'all' : 'necessary';
  document.cookie = `topdanbul_cookie_consent=${value}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

export function CookieConsentBanner() {
  const [visible, setVisible] = React.useState(false);
  const [showSettings, setShowSettings] = React.useState(false);
  const [functionalEnabled, setFunctionalEnabled] = React.useState(false);

  React.useEffect(() => {
    try {
      const existing = window.localStorage.getItem(STORAGE_KEY);
      if (!existing) {
        setVisible(true);
      } else {
        const parsed = JSON.parse(existing) as Partial<CookiePreferences>;
        setFunctionalEnabled(Boolean(parsed.functional));
      }
    } catch {
      setVisible(true);
    }

    function handleReopen() {
      setShowSettings(true);
      setVisible(true);
    }

    window.addEventListener('topdanbul:open-cookie-settings', handleReopen);
    return () => {
      window.removeEventListener('topdanbul:open-cookie-settings', handleReopen);
    };
  }, []);

  if (!visible) return null;

  function handleAcceptAll() {
    setFunctionalEnabled(true);
    saveConsent(true);
    setVisible(false);
    setShowSettings(false);
  }

  function handleNecessaryOnly() {
    setFunctionalEnabled(false);
    saveConsent(false);
    setVisible(false);
    setShowSettings(false);
  }

  function handleSaveCustom() {
    saveConsent(functionalEnabled);
    setVisible(false);
    setShowSettings(false);
  }

  return (
    <div
      role="dialog"
      aria-label="Çerez Tercihleri"
      className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] md:bottom-5 left-3 right-3 sm:left-5 sm:right-auto sm:max-w-lg max-h-[calc(100dvh-7.5rem)] overflow-y-auto z-50 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xl animate-fade-in"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-primary">
            <Cookie className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-brand-navy">
              Çerez ve Gizlilik Tercihleriniz
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              TopdanBul reklam takip çerezi kullanmaz; yalnızca güvenli oturum
              ve temel site işleyişi için zorunlu çerezler kullanır. Detaylar
              için{' '}
              <Link
                href="/cerez-politikasi"
                className="font-semibold text-brand-primary hover:underline"
              >
                Çerez Politikası
              </Link>{' '}
              ve{' '}
              <Link
                href="/kvkk"
                className="font-semibold text-brand-primary hover:underline"
              >
                KVKK
              </Link>{' '}
              sayfalarımızı inceleyebilirsiniz.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleNecessaryOnly}
          aria-label="Yalnızca zorunlu çerezlerle kapat"
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {showSettings && (
        <div className="mt-3.5 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/90 p-3 text-xs">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-bold text-brand-navy flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Zorunlu Oturum &amp; Güvenlik Çerezleri
              </p>
              <p className="text-[11px] text-slate-500">
                Giriş oturumu ve temel güvenlik için her zaman aktiftir.
              </p>
            </div>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 shrink-0">
              Aktif
            </span>
          </div>

          <label
            htmlFor="cookie-functional-toggle"
            className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200 cursor-pointer"
          >
            <div>
              <p className="font-bold text-brand-navy">
                İşlevsel Deneyim Tercihleri (Opsiyonel)
              </p>
              <p className="text-[11px] text-slate-500">
                Filtre ve görünüm tercihlerinizi hatırlamak için kullanılır.
              </p>
            </div>
            <input
              id="cookie-functional-toggle"
              type="checkbox"
              checked={functionalEnabled}
              onChange={(e) => setFunctionalEnabled(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary shrink-0"
            />
          </label>
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-end gap-2">
        {!showSettings ? (
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Tercihleri Yönet
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSaveCustom}
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1 rounded-lg border border-brand-primary/30 bg-brand-soft px-3 py-2 text-xs font-bold text-brand-corporate hover:bg-blue-100"
          >
            Seçimi Kaydet
          </button>
        )}

        <button
          type="button"
          onClick={handleNecessaryOnly}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-brand-navy hover:bg-slate-50 text-center"
        >
          Yalnızca Zorunlu
        </button>

        <button
          type="button"
          onClick={handleAcceptAll}
          className="rounded-lg bg-brand-primary px-3 py-2 text-xs font-semibold text-white hover:bg-brand-primary-hover text-center"
        >
          Tümünü Kabul Et
        </button>
      </div>
    </div>
  );
}
