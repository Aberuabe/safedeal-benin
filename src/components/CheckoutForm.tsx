"use client";

import { useState } from "react";
import { initiatePaymentAction } from "@/app/actions";
import { Loader2, Mail, Smartphone, ShieldCheck, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export default function CheckoutForm({ escrowId, montant }: { escrowId: string, montant: number }) {
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");

    const handlePayment = async (e: React.FormEvent) => {
        e.preventDefault();
        
        const BENIN_PHONE_REGEX = /^(?:\+229|229)?(01\d{8})$/;
        if (!BENIN_PHONE_REGEX.test(phone)) {
            toast.error("Numéro de téléphone invalide (format : 01XXXXXXXX)");
            return;
        }

        setLoading(true);
        try {
            await initiatePaymentAction(escrowId, email, phone);
        } catch (error: any) {
            // Next.js handles redirects via errors, ignore them
            if (!error.message?.includes("NEXT_REDIRECT")) {
                toast.error(error.message || "Une erreur est survenue");
                setLoading(false);
            }
        }
    };

    return (
        <form onSubmit={handlePayment} className="space-y-6">
            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">
                        Votre Email
                    </label>
                    <div className="relative">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                            <Mail size={18} />
                        </div>
                        <input 
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="nom@exemple.com"
                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold transition-all text-slate-900"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">
                        Votre Téléphone / WhatsApp
                    </label>
                    <div className="relative">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                            <Smartphone size={18} />
                        </div>
                        <input 
                            type="tel"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="01 00 00 00 00"
                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold transition-all text-slate-900"
                        />
                    </div>
                    <p className="text-[10px] text-slate-400 italic px-1">Ce numéro sera partagé avec le vendeur pour faciliter la livraison.</p>
                </div>
            </div>

            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 flex gap-3 items-start">
                <ShieldCheck className="text-emerald-600 shrink-0" size={20} />
                <p className="text-[11px] text-emerald-800 leading-relaxed font-medium">
                    Vos fonds seront bloqués en sécurité par <b>Safe-Deal</b> et ne seront libérés au vendeur qu'après votre confirmation de réception.
                </p>
            </div>

            <button 
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-black text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-slate-200 disabled:opacity-50"
            >
                {loading ? <Loader2 className="animate-spin" size={20} /> : (
                    <>
                        Payer {montant.toLocaleString()} FCFA
                        <ArrowRight size={20} />
                    </>
                )}
            </button>
        </form>
    );
}
