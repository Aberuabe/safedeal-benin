"use client";

import { openDisputeAction } from "@/app/actions";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function DisputeButton({ escrowId }: { escrowId: string }) {
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [raison, setRaison] = useState("");

  const handleOpenDispute = async () => {
    if (!raison.trim()) {
        toast.error("Veuillez préciser la raison du litige");
        return;
    }

    setLoading(true);
    try {
      const result = await openDisputeAction(escrowId, raison);
      if (result.success) {
        toast.success("Litige ouvert. Safe-Deal va examiner la transaction.");
        setShowModal(false);
      }
    } catch (error: any) {
      toast.error(error.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="w-full mt-4 bg-white border-2 border-red-100 text-red-500 hover:bg-red-50 font-bold py-3 rounded-2xl flex items-center justify-center gap-2 transition-all text-sm"
      >
        <AlertTriangle size={18} />
        Ouvrir un litige (Colis non reçu)
      </button>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-6 space-y-4"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-slate-900">Signaler un problème</h3>
                <button onClick={() => setShowModal(false)} className="text-slate-400">
                    <X size={24} />
                </button>
              </div>

              <p className="text-sm text-slate-500">
                L'argent restera bloqué. Si le vendeur ne justifie pas l'envoi sous 48h, vous serez remboursé automatiquement.
              </p>

              <textarea 
                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-red-500 h-32"
                placeholder="Expliquez brièvement le problème (ex: vendeur injoignable, délai dépassé...)"
                value={raison}
                onChange={(e) => setRaison(e.target.value)}
              />

              <button
                onClick={handleOpenDispute}
                disabled={loading}
                className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin" size={20} /> : "Confirmer l'ouverture du litige"}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
