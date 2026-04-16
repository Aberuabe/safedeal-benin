import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-12 text-center space-y-4 shadow-xl shadow-slate-200/50 border border-slate-100">
        <div className="relative w-20 h-20 mx-auto">
            <div className="absolute inset-0 bg-emerald-100 rounded-2xl rotate-6 animate-pulse"></div>
            <div className="absolute inset-0 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200">
                <Loader2 className="text-white animate-spin" size={32} />
            </div>
        </div>
        <div>
            <h2 className="text-xl font-black text-slate-900">Préparation du formulaire</h2>
            <p className="text-sm text-slate-400 font-medium">Sécurisation de votre accès...</p>
        </div>
      </div>
    </div>
  );
}
