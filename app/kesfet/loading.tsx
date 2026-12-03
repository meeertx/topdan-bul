import * as React from 'react';

export default function KesfetLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-pulse">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="h-3.5 w-28 rounded bg-slate-200" />
          <div className="h-8 w-72 rounded-lg bg-slate-200" />
          <div className="h-4 w-48 rounded bg-slate-100" />
        </div>
        <div className="h-10 w-52 rounded-xl bg-slate-200" />
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <div className="hidden lg:block w-72 shrink-0 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="h-5 w-28 rounded bg-slate-200" />
          <div className="h-10 w-full rounded-lg bg-slate-100" />
          <div className="h-10 w-full rounded-lg bg-slate-100" />
          <div className="h-10 w-full rounded-lg bg-slate-100" />
          <div className="h-10 w-full rounded-lg bg-slate-200" />
        </div>

        <div className="flex-1 w-full grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-card"
            >
              <div className="h-44 w-full bg-slate-200" />
              <div className="p-4 space-y-3">
                <div className="h-5 w-3/4 rounded bg-slate-200" />
                <div className="h-3.5 w-1/2 rounded bg-slate-100" />
                <div className="flex gap-2 pt-2">
                  <div className="h-9 flex-1 rounded-lg bg-slate-200" />
                  <div className="h-9 w-20 rounded-lg bg-slate-100" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
