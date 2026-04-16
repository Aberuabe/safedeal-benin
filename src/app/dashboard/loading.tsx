import React from 'react';
import { Loader2, LayoutDashboard } from 'lucide-react';

export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-[2.5rem] p-12 text-center space-y-6 shadow-xl shadow-slate-200/50 border border-slate-100">
        <div className="relative w-20 h-20 mx-auto">
            <div className="absolute inset-0 bg-indigo-100 rounded-3xl rotate-6 animate-pulse"></div>
            <div className="absolute inset-0 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-lg shadow-indigo-200">
                <LayoutDashboard className="text-white animate-pulse" size={32} />
            </div>
        </div>
        <div className="space-y-2">
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Accès au Dashboard</h2>
            <div className="flex items-center justify-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest">
                <Loader2 className="animate-spin" size={14} />
                Chargement de vos ventes...
            </div>
        </div>
      </div>
    </div>
  );
}
