import * as React from 'react';

export default function TaleplerLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6 animate-pulse">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="h-3.5 w-36 rounded bg-slate-200" />
          <div className="h-8 w-72 rounded-lg bg-slate-200" />
          <div className="h-4 w-56 rounded bg-slate-100" />
        </div>
        <div className="h-10 w-44 rounded-xl bg-slate-200" />
      </div>

      <div className="h-16 w-full rounded-2xl border border-slate-200 bg-white" />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-4"
          >
            <div className="flex gap-2">
              <div className="h-5 w-24 rounded-full bg-slate-200" />
              <div className="h-5 w-28 rounded-full bg-slate-100" />
            </div>
            <div className="h-6 w-4/5 rounded-md bg-slate-200" />
            <div className="h-12 w-full rounded-xl bg-slate-100" />
            <div className="flex justify-between pt-2">
              <div className="h-4 w-28 rounded bg-slate-100" />
              <div className="h-9 w-28 rounded-lg bg-slate-200" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
