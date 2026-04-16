"use client";

import React from "react";

export default function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar Skeleton */}
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 flex-col p-6 space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-100 rounded-xl animate-pulse" />
          <div className="h-6 w-24 bg-slate-100 rounded animate-pulse" />
        </div>
        <div className="space-y-4">
          <div className="h-10 w-full bg-slate-50 rounded-xl animate-pulse" />
          <div className="h-10 w-full bg-slate-50 rounded-xl animate-pulse" />
        </div>
      </aside>

      {/* Main Content Skeleton */}
      <main className="flex-grow p-4 md:p-8 space-y-8">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <div className="h-8 w-48 bg-slate-200 rounded-xl animate-pulse" />
            <div className="h-4 w-64 bg-slate-100 rounded animate-pulse" />
          </div>
          <div className="h-12 w-32 bg-slate-200 rounded-2xl animate-pulse" />
        </div>

        {/* Stats Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <div className="w-12 h-12 bg-slate-50 rounded-2xl animate-pulse" />
              <div className="space-y-2">
                <div className="h-3 w-20 bg-slate-100 rounded animate-pulse" />
                <div className="h-8 w-32 bg-slate-200 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>

        {/* Table Skeleton */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 h-16 border-b border-slate-50 bg-slate-50/30 animate-pulse" />
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex justify-between items-center">
                <div className="h-4 w-48 bg-slate-50 rounded animate-pulse" />
                <div className="h-4 w-24 bg-slate-50 rounded animate-pulse" />
                <div className="h-4 w-16 bg-slate-50 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
