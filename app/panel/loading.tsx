import * as React from 'react';

export default function PanelLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-3">
        <div className="h-6 w-56 rounded-lg bg-slate-200" />
        <div className="h-4 w-80 max-w-full rounded-md bg-slate-100" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-3"
          >
            <div className="h-3.5 w-24 rounded bg-slate-100" />
            <div className="h-8 w-20 rounded-lg bg-slate-200" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
        <div className="h-5 w-44 rounded bg-slate-200" />
        <div className="space-y-3">
          <div className="h-16 w-full rounded-xl bg-slate-100" />
          <div className="h-16 w-full rounded-xl bg-slate-100" />
          <div className="h-16 w-full rounded-xl bg-slate-100" />
        </div>
      </div>
    </div>
  );
}
