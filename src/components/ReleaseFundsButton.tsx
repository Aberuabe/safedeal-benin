"use client";

import { releaseFundsAction } from "@/app/actions";
import { CheckCircle, Loader2, AlertTriangle, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function ReleaseFundsButton({ escrowId }: { escrowId: string }) {
  const [loading, setLoading] = useState(false);
  const [released, setReleased] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleRelease = async () => {
    setLoading(true);
    try {
      const result = await releaseFundsAction(escrowId);
      if (result.success) {
        setReleased(true);
        toast.success("Fonds débloqués ! Le vendeur sera payé sous peu.");
      }
    } catch (error: any) {
      toast.error(error.message || "Une erreur est survenue lors du déblocage.");
    } finally {
      setLoading(false);
      setShowConfirm(false);
    }
  };

  if (released) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-green-50 text-green-700 p-5 rounded-2xl flex items-center gap-3 border border-green-100 shadow-sm"
      >
        <CheckCircle size={24} className="shrink-0" />
        <div>
          <p className="font-bold text-sm">Argent débloqué !</p>
          <p className="text-xs opacity-80 text-green-600">La transaction est maintenant terminée.</p>
        </div>
      </motion.div>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowConfirm(true)}
        disabled={loading}
        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold py-5 rounded-2xl flex items-center justify-center gap-3 shadow-lg shadow-indigo-100 transition-all active:scale-95"
      >
        <CheckCircle size={20} />
        J'ai reçu mon colis (Débloquer l'argent)
      </button>

      {/* Modern Confirmation Modal */}
      <AnimatePresence>
        {showConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 text-center space-y-4">
                <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-amber-500">
                  <AlertTriangle size={32} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-slate-900">Confirmer la réception ?</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Assurez-vous que le colis est bien conforme. Une fois validé, 
                    <b> l'argent sera définitivement envoyé au vendeur.</b>
                  </p>
                </div>
                <div className="flex flex-col gap-2 pt-2">
                  <button
                    onClick={handleRelease}
                    disabled={loading}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : "Oui, débloquer les fonds"}
                  </button>
                  <button
                    onClick={() => setShowConfirm(false)}
                    disabled={loading}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-4 rounded-xl transition-all"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
