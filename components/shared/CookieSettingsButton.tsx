'use client';

import * as React from 'react';

export function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={() => {
        window.dispatchEvent(new Event('topdanbul:open-cookie-settings'));
      }}
      className="hover:text-slate-300 transition-colors underline-offset-2 hover:underline"
    >
      Çerez Tercihleri
    </button>
  );
}
