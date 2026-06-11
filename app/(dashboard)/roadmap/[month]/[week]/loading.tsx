import React from 'react';

export default function WeekLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Navigation skeleton */}
      <div className="flex items-center justify-between">
        <div className="h-4 w-32 bg-slate-800 rounded"></div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-28 bg-slate-800 rounded-lg"></div>
          <div className="h-8 w-24 bg-slate-800 rounded-lg"></div>
        </div>
      </div>

      {/* Week Header Skeleton */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-6">
        <div className="border-b border-slate-850 pb-5 space-y-2">
          <div className="h-3 w-16 bg-indigo-500/20 rounded"></div>
          <div className="h-7 w-48 bg-slate-800 rounded"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="h-4 w-28 bg-slate-800 rounded"></div>
              <div className="grid grid-cols-2 gap-2">
                <div className="h-10 bg-slate-800/40 border border-slate-800/30 rounded-lg"></div>
                <div className="h-10 bg-slate-800/40 border border-slate-800/30 rounded-lg"></div>
                <div className="h-10 bg-slate-800/40 border border-slate-800/30 rounded-lg"></div>
                <div className="h-10 bg-slate-800/40 border border-slate-800/30 rounded-lg"></div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="h-4 w-36 bg-slate-800 rounded"></div>
              <div className="flex gap-2">
                <div className="h-7 w-16 bg-slate-800/60 rounded-lg"></div>
                <div className="h-7 w-20 bg-slate-800/60 rounded-lg"></div>
                <div className="h-7 w-12 bg-slate-800/60 rounded-lg"></div>
              </div>
            </div>
          </div>

          <div className="space-y-6 md:border-l md:border-slate-800 md:pl-8">
            <div className="h-24 bg-slate-800/20 border border-slate-800/40 rounded-xl"></div>
            <div className="h-20 bg-slate-800/20 border border-slate-800/40 rounded-xl"></div>
          </div>
        </div>
      </div>

      {/* Days grid skeleton */}
      <div className="space-y-4">
        <div className="h-6 w-36 bg-slate-800 rounded"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-slate-900/30 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                <div className="h-6 w-20 bg-slate-800 rounded"></div>
                <div className="h-4 w-12 bg-slate-800 rounded"></div>
              </div>
              <div className="space-y-2.5">
                <div className="h-11 bg-slate-850/60 rounded-lg"></div>
                <div className="h-11 bg-slate-850/60 rounded-lg"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
