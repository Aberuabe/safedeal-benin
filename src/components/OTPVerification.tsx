"use client";

import { useState, useEffect } from "react";
import { ShieldCheck, Loader2, Smartphone, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function OTPVerification({ 
    phone, 
    onVerified 
}: { 
    phone: string, 
    onVerified: () => void 
}) {
    const [step, setStep] = useState<"SEND" | "VERIFY" | "SUCCESS">("SEND");
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState(0);

    const simulatedOTP = "1234"; // Code de test simple

    const sendOTP = () => {
        setLoading(true);
        // Simulation d'envoi via un service comme OpenSMS Bénin ou Twilio
        setTimeout(() => {
            setLoading(false);
            setStep("VERIFY");
            setTimer(60);
            toast.success(`Code envoyé au ${phone} (Test: 1234)`);
        }, 1500);
    };

    const verifyOTP = () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            if (code === simulatedOTP) {
                setStep("SUCCESS");
                setTimeout(() => onVerified(), 1500);
            } else {
                toast.error("Code invalide. Réessayez.");
            }
        }, 1000);
    };

    useEffect(() => {
        if (timer > 0) {
            const t = setInterval(() => setTimer(prev => prev - 1), 1000);
            return () => clearInterval(t);
        }
    }, [timer]);

    return (
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
            <AnimatePresence mode="wait">
                {step === "SEND" && (
                    <motion.div 
                        key="send"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="text-center space-y-4"
                    >
                        <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto">
                            <Smartphone size={32} />
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-bold text-slate-900">Vérification du numéro</h3>
                            <p className="text-xs text-slate-500">Nous allons envoyer un code de sécurité au <b>{phone}</b></p>
                        </div>
                        <button 
                            onClick={sendOTP}
                            disabled={loading}
                            className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl hover:bg-black transition-all flex items-center justify-center gap-2"
                        >
                            {loading ? <Loader2 className="animate-spin" size={20} /> : "Envoyer le code SMS"}
                        </button>
                    </motion.div>
                )}

                {step === "VERIFY" && (
                    <motion.div 
                        key="verify"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="text-center space-y-6"
                    >
                        <div className="space-y-1">
                            <h3 className="font-bold text-slate-900">Entrez le code</h3>
                            <p className="text-xs text-slate-500">Saisissez les 4 chiffres reçus par SMS</p>
                        </div>
                        
                        <input 
                            type="text"
                            maxLength={4}
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            placeholder="0 0 0 0"
                            className="w-32 text-center text-2xl font-black tracking-[0.5em] py-3 border-b-2 border-slate-200 outline-none focus:border-indigo-600 transition-colors"
                        />

                        <div className="space-y-3">
                            <button 
                                onClick={verifyOTP}
                                disabled={loading || code.length < 4}
                                className="w-full bg-emerald-600 text-white font-black py-4 rounded-2xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-100"
                            >
                                {loading ? <Loader2 className="animate-spin" size={20} /> : "Vérifier le code"}
                            </button>
                            
                            <p className="text-[10px] font-bold text-slate-400 uppercase">
                                {timer > 0 ? `Renvoyer dans ${timer}s` : (
                                    <button onClick={sendOTP} className="text-indigo-600 hover:underline">Renvoyer le code</button>
                                )}
                            </p>
                        </div>
                    </motion.div>
                )}

                {step === "SUCCESS" && (
                    <motion.div 
                        key="success"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-8 space-y-4"
                    >
                        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                            <CheckCircle2 size={40} />
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-bold text-emerald-900">Numéro vérifié !</h3>
                            <p className="text-xs text-emerald-700">Sécurisation du compte réussie.</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
