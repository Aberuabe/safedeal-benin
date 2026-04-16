"use client";

import React, { useState } from 'react';
import { Check, ShieldCheck, Zap, Loader2 } from 'lucide-react';
import { initiateSubscriptionAction } from '@/app/actions';
import { toast } from 'sonner';

export default function PricingPlans({ currentPlan = "FREE" }: { currentPlan?: string }) {
  const [loading, setLoading] = useState(false);

  const plans = [
    {
      id: "FREE",
      name: "Standard",
      price: "Gratuit",
      commission: "3%",
      features: [
        "Transactions sécurisées",
        "Assistance litige standard",
        "Paiement par MoMo",
        "Dashboard de base"
      ],
      buttonText: "Plan Actuel",
      highlight: false
    },
    {
      id: "PRO",
      name: "Vendeur PRO",
      price: "2 000 FCFA",
      period: "/ mois",
      commission: "1%",
      features: [
        "Commission réduite (1%)",
        "Badge 'Vendeur Certifié'",
        "Priorité sur les litiges",
        "Statistiques avancées",
        "Support WhatsApp dédié"
      ],
      buttonText: "Passer au Plan PRO",
      highlight: true
    }
  ];

  async function handleSubscribe() {
    setLoading(true);
    try {
      await initiateSubscriptionAction();
    } catch (error: any) {
      // Les redirections de Next.js sont gérées par les actions serveurs
      if (!error.message?.includes("NEXT_REDIRECT")) {
        toast.error(error.message || "Erreur lors de l'initiation de l'abonnement.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto p-2">
      {plans.map((plan) => (
        <div 
          key={plan.id} 
          className={`relative rounded-3xl p-8 border-2 transition-all ${
            plan.highlight 
              ? 'bg-white border-indigo-600 shadow-2xl shadow-indigo-100 scale-105 z-10' 
              : 'bg-slate-50 border-slate-100 shadow-sm'
          }`}
        >
          {plan.highlight && (
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg">
              Recommandé
            </div>
          )}

          <div className="mb-8">
            <h3 className={`text-xl font-black mb-2 ${plan.highlight ? 'text-indigo-600' : 'text-slate-900'}`}>
              {plan.name}
            </h3>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-slate-900">{plan.price}</span>
              {plan.period && <span className="text-slate-400 text-sm font-bold">{plan.period}</span>}
            </div>
            <p className="text-emerald-600 font-bold text-sm mt-2">Commission : {plan.commission}</p>
          </div>

          <ul className="space-y-4 mb-8">
            {plan.features.map((feature, i) => (
              <li key={i} className="flex items-center gap-3 text-sm font-medium text-slate-600">
                <div className={`p-1 rounded-full ${plan.highlight ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-500'}`}>
                  <Check size={12} strokeWidth={4} />
                </div>
                {feature}
              </li>
            ))}
          </ul>

          {plan.id === currentPlan ? (
            <button 
              disabled 
              className="w-full py-4 rounded-2xl bg-slate-200 text-slate-500 font-black text-sm uppercase cursor-not-allowed"
            >
              Votre plan actuel
            </button>
          ) : (
            <button 
              onClick={handleSubscribe}
              disabled={loading}
              className={`w-full py-4 rounded-2xl font-black text-sm uppercase transition-all shadow-lg flex items-center justify-center gap-2 ${
                plan.highlight 
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200' 
                  : 'bg-white border border-slate-200 text-slate-900 hover:bg-slate-50'
              }`}
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : (plan.highlight ? <Zap size={18} fill="currentColor" /> : <ShieldCheck size={18} />)}
              {plan.buttonText}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
