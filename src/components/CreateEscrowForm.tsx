"use client";

import React, { useState, useRef } from 'react';
import { ShieldCheck, ArrowRight, Info, Zap, Star, Loader2 } from 'lucide-react';
import { createEscrowAction } from '@/app/actions';
import Link from 'next/link';
import { toast } from 'sonner';
import OTPVerification from './OTPVerification';

interface CreateEscrowFormProps {
  isPro: boolean;
  initialPhone?: string;
}

export default function CreateEscrowForm({ isPro, initialPhone }: CreateEscrowFormProps) {
  const [montant, setMontant] = useState<string>("");
  const [phone, setPhone] = useState(initialPhone || "");
  const [showOTP, setShowOTP] = useState(false);
  const [isOTPValidated, setIsOTPValidated] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const formRef = useRef<HTMLFormElement>(null);

  const montantNum = parseFloat(montant) || 0;
  
  const commissionRate = isPro ? 0.01 : 0.03;
  const commissionSafeDeal = montantNum * commissionRate;
  const fraisFedaPay = montantNum * 0.04; // Estimation moyenne des frais MoMo/FedaPay
  const netVendeur = montantNum - commissionSafeDeal - fraisFedaPay;

  const handleSubmit = (e: React.FormEvent) => {
    // Si déjà validé ou si c'est le numéro initial, on laisse passer la soumission
    if (isOTPValidated || (initialPhone && phone === initialPhone)) {
        return;
    }

    e.preventDefault();
    
    // Validation simple du format Bénin
    const BENIN_PHONE_REGEX = /^(?:\+229|229)?(01\d{8})$/;
    if (!BENIN_PHONE_REGEX.test(phone)) {
        toast.error("Format de téléphone invalide (ex: 01XXXXXXXX)");
        return;
    }
    setShowOTP(true);
  };

  const handleOTPVerified = () => {
    setIsOTPValidated(true);
    setShowOTP(false);
    // On soumet le formulaire réellement cette fois
    setTimeout(() => {
        formRef.current?.requestSubmit();
    }, 100);
  };

  if (showOTP) {
    return (
        <div className="space-y-4">
            <button 
                onClick={() => setShowOTP(false)}
                className="text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
            >
                ← Corriger le numéro
            </button>
            <div className="bg-white border border-slate-100 rounded-3xl p-2">
                <OTPVerification 
                    phone={phone} 
                    onVerified={handleOTPVerified} 
                />
            </div>
        </div>
    );
  }

  return (
    <form 
        ref={formRef}
        action={createEscrowAction} 
        onSubmit={handleSubmit}
        className="space-y-4"
    >
      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100 mb-4">
        <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-lg ${isPro ? 'bg-amber-100 text-amber-600' : 'bg-slate-200 text-slate-500'}`}>
                {isPro ? <Zap size={14} fill="currentColor" /> : <Star size={14} />}
            </div>
            <span className="text-xs font-bold text-slate-600">Plan {isPro ? 'PRO' : 'Standard'}</span>
        </div>
        <span className="text-[10px] font-black text-emerald-600 uppercase tracking-tight">
            Frais : {isPro ? '1%' : '3%'}
        </span>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1">Désignation du colis</label>
        <input 
          name="titre"
          type="text" 
          required
          placeholder="Ex: Mèches, Téléphone, Vêtement..." 
          className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-slate-900"
        />
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Montant à payer par l'acheteur (FCFA)</label>
          <input 
            name="montant"
            type="number" 
            required
            value={montant}
            onChange={(e) => setMontant(e.target.value)}
            placeholder="Ex: 300000" 
            className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-lg font-bold"
          />
        </div>

        {montantNum > 0 && (
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-3 animate-in fade-in slide-in-from-top-2">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Détails de la transaction</h4>
            
            <div className="flex justify-between text-xs font-medium text-slate-600">
              <span>Frais de transaction MoMo (FedaPay)</span>
              <span className="text-red-500">-{fraisFedaPay.toLocaleString()} FCFA</span>
            </div>
            
            <div className="flex justify-between text-xs font-medium text-slate-600">
              <span>Frais de service Safe-Deal ({isPro ? '1%' : '3%'})</span>
              <span className="text-red-500">-{commissionSafeDeal.toLocaleString()} FCFA</span>
            </div>

            <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
              <span className="text-sm font-black text-slate-900">Vous recevrez net :</span>
              <span className="text-lg font-black text-emerald-600">{netVendeur > 0 ? Math.round(netVendeur).toLocaleString() : 0} FCFA</span>
            </div>

            {!isPro && (
                <div className="bg-indigo-50 p-3 rounded-xl flex gap-2 items-start border border-indigo-100">
                    <Zap size={14} className="text-indigo-600 shrink-0 mt-0.5" />
                    <p className="text-[10px] text-indigo-800 leading-relaxed">
                        <b>Passez PRO :</b> Réduisez vos frais à 1% et recevez vos fonds plus vite. <Link href="/dashboard/profile" className="font-bold underline">En savoir plus</Link>
                    </p>
                </div>
            )}
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1">Votre numéro MoMo (Receveur)</label>
        <input 
          name="telephone"
          type="tel" 
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Ex: 0100000000" 
          className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-slate-900 font-bold"
        />
        <p className="text-[10px] text-slate-400 mt-1 ml-1 italic">Une vérification SMS sera faite pour ce numéro.</p>
      </div>

      <div className="flex items-start gap-3 p-2">
        <input 
          id="cgu"
          name="cgu"
          type="checkbox" 
          required
          className="mt-1 w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 cursor-pointer"
        />
        <label htmlFor="cgu" className="text-xs text-slate-500 leading-tight cursor-pointer">
          J'accepte les <Link href="/cgu" className="text-emerald-600 font-bold hover:underline">Conditions Générales d'Utilisation</Link> et la politique de protection des données (APDP).
        </label>
      </div>

      <button 
        type="submit"
        disabled={loading}
        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-100 transition-all active:scale-95 disabled:opacity-50"
      >
        {loading ? <Loader2 className="animate-spin" size={20} /> : (
            <>
                Générer le lien sécurisé
                <ArrowRight size={20} />
            </>
        )}
      </button>
    </form>
  );
}
