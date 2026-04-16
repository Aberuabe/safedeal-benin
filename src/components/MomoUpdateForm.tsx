"use client";

import { useState } from "react";
import { Phone, Save, Loader2, ShieldAlert, Smartphone } from "lucide-react";
import { updateMomoNumberAction } from "@/app/actions";
import { toast } from "sonner";
import OTPVerification from "./OTPVerification";

export default function MomoUpdateForm({ currentNumber }: { currentNumber: string | null }) {
    const [loading, setLoading] = useState(false);
    const [newNumber, setNewNumber] = useState(currentNumber || "");
    const [showOTP, setShowOTP] = useState(false);

    const handleInitialSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validation simple du format Bénin
        const BENIN_PHONE_REGEX = /^(?:\+229|229)?(01\d{8})$/;
        if (!BENIN_PHONE_REGEX.test(newNumber)) {
            toast.error("Format de téléphone invalide (ex: 01XXXXXXXX)");
            return;
        }

        if (newNumber === currentNumber) {
            toast.info("C'est déjà votre numéro actuel.");
            return;
        }

        // Au lieu de sauvegarder tout de suite, on affiche l'OTP
        setShowOTP(true);
    };

    const handleOTPVerified = async () => {
        setLoading(true);
        try {
            const result = await updateMomoNumberAction(newNumber);
            if (result.success) {
                toast.success("Numéro MoMo mis à jour et vérifié !");
                setShowOTP(false);
            }
        } catch (error: any) {
            toast.error(error.message || "Erreur lors de la mise à jour");
        } finally {
            setLoading(false);
        }
    };

    if (showOTP) {
        return (
            <div className="space-y-4">
                <button 
                    onClick={() => setShowOTP(false)}
                    className="text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
                >
                    ← Modifier le numéro
                </button>
                <OTPVerification 
                    phone={newNumber} 
                    onVerified={handleOTPVerified} 
                />
            </div>
        );
    }

    return (
        <form onSubmit={handleInitialSubmit} className="space-y-6">
            <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex gap-3 items-start">
                <ShieldAlert className="text-amber-600 shrink-0" size={20} />
                <div className="space-y-1">
                    <p className="text-xs font-bold text-amber-900 uppercase">Attention</p>
                    <p className="text-[11px] text-amber-800 leading-relaxed">
                        C'est sur ce numéro que vous recevrez l'argent de vos ventes. 
                        <b> Une vérification par SMS sera demandée.</b>
                    </p>
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">
                    Numéro MoMo (Bénin)
                </label>
                <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                        <Smartphone size={20} />
                    </div>
                    <input 
                        type="tel"
                        value={newNumber}
                        onChange={(e) => setNewNumber(e.target.value)}
                        placeholder="01 00 00 00 00"
                        className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold transition-all text-slate-900"
                        required
                    />
                </div>
            </div>

            <button 
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-black text-white font-black py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-xl shadow-slate-200 disabled:opacity-50"
            >
                {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                Mettre à jour mon numéro
            </button>
        </form>
    );
}
