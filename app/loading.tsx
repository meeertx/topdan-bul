import * as React from 'react';

export default function GlobalLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6 animate-pulse">
      <div className="space-y-3">
        <div className="h-4 w-32 rounded-md bg-slate-200" />
        <div className="h-8 w-72 sm:w-96 rounded-lg bg-slate-200" />
        <div className="h-4 w-64 rounded-md bg-slate-100" />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div
            key={item}
            className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-card"
          >
            <div className="h-40 w-full rounded-xl bg-slate-200" />
            <div className="space-y-2">
              <div className="h-5 w-3/4 rounded-md bg-slate-200" />
              <div className="h-4 w-1/2 rounded-md bg-slate-100" />
            </div>
            <div className="flex gap-2 pt-2">
              <div className="h-9 flex-1 rounded-lg bg-slate-200" />
              <div className="h-9 w-24 rounded-lg bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
