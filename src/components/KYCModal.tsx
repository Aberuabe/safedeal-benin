"use client";

import React, { useState, useRef } from 'react';
import { ShieldCheck, Upload, Loader2, CheckCircle2, Clock, FileImage, X } from 'lucide-react';
import { toast } from 'sonner';
import { submitKYCAction } from '@/app/actions';

export default function KYCModal({ status = "NONE" }: { status?: string }) {
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    if (!selectedFile) {
      toast.error("Veuillez sélectionner une photo de votre pièce d'identité.");
      return;
    }

    setLoading(true);
    try {
      const result = await submitKYCAction(formData);
      if (result.success) {
        toast.success("Demande de vérification soumise !");
      }
    } catch (error: any) {
      toast.error(error.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Le fichier est trop lourd (max 5 Mo)");
        return;
      }
      setSelectedFile(file);
    }
  };

  if (status === "PENDING") {
    return (
      <div className="border border-amber-200 bg-amber-50/30 rounded-3xl p-8 text-center space-y-4">
        <Clock className="h-12 w-12 text-amber-500 mx-auto" />
        <h3 className="text-xl font-bold text-amber-800">Vérification en cours</h3>
        <p className="text-sm text-amber-700">
          Votre identité est en cours de validation par nos agents. Vous recevrez une notification dès que votre compte sera certifié.
        </p>
      </div>
    );
  }

  if (status === "VERIFIED") {
    return (
      <div className="border border-green-200 bg-green-50/30 rounded-3xl p-8 text-center space-y-4">
        <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto" />
        <h3 className="text-xl font-bold text-green-800">Compte Vérifié 🇧🇯</h3>
        <p className="text-sm text-green-700">
          Félicitations, votre identité a été confirmée. Vous bénéficiez désormais de la confiance maximale sur la plateforme.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
      <div className="bg-slate-50 border-b border-slate-100 p-6">
        <div className="flex items-center space-x-2 mb-1">
          <ShieldCheck className="h-6 w-6 text-emerald-600" />
          <h3 className="text-lg font-bold text-slate-900">Certification d'Identité</h3>
        </div>
        <p className="text-xs text-slate-500">
          Obligatoire pour les vendeurs professionnels selon le Code du numérique.
        </p>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="p-6 space-y-4">
          <div className="space-y-2">
            <label htmlFor="idNumber" className="text-xs font-bold text-slate-500 uppercase">Numéro CIP ou Biométrique</label>
            <input 
                id="idNumber" 
                name="idNumber"
                type="text"
                placeholder="Ex: 123456789012" 
                required 
                maxLength={12} 
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase">Justificatif d'identité (Photo)</label>
            
            <input 
              type="file"
              name="idCardFile"
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileChange}
            />

            {!selectedFile ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200 p-8 rounded-2xl text-center space-y-2 hover:bg-slate-50 hover:border-emerald-300 transition-all cursor-pointer group"
              >
                <Upload className="h-8 w-8 text-slate-400 mx-auto group-hover:text-emerald-500 transition-colors" />
                <div>
                  <p className="text-xs text-slate-600 font-bold uppercase tracking-wider">Cliquez pour téléverser</p>
                  <p className="text-[10px] text-slate-400 mt-1">JPG, PNG jusqu'à 5 Mo</p>
                </div>
              </div>
            ) : (
              <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-center gap-3">
                <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600">
                  <FileImage size={20} />
                </div>
                <div className="flex-grow min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{selectedFile.name}</p>
                  <p className="text-[10px] text-slate-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} Mo</p>
                </div>
                <button 
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="p-1 hover:bg-emerald-100 rounded-full text-emerald-600 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="bg-slate-50 border-t border-slate-100 p-4">
          <button 
            type="submit" 
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-lg shadow-emerald-100" 
            disabled={loading}
          >
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Analyse...</> : "Soumettre pour vérification"}
          </button>
        </div>
      </form>
    </div>
  );
}
