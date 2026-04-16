"use client";

import { resolveDisputeAction } from "@/app/actions";
import { CheckCircle2, RotateCcw, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import ConfirmModal from "@/components/ConfirmModal";

export default function ResolveDisputeButton({ escrowId, resolution }: { escrowId: string, resolution: "RELEASE" | "REFUND" }) {
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleAction = async () => {
    setLoading(true);
    try {
      const result = await resolveDisputeAction(escrowId, resolution);
      if (result.success) {
        toast.success(resolution === "RELEASE" ? "Fonds libérés au vendeur" : "Acheteur remboursé");
        setShowConfirm(false);
      }
    } catch (error: any) {
      toast.error(error.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  const isRelease = resolution === "RELEASE";

  return (
    <>
      <button
        onClick={() => setShowConfirm(true)}
        disabled={loading}
        className={`flex items-center justify-center gap-2 font-bold py-3 rounded-xl transition-all disabled:opacity-50 text-[10px] uppercase w-full ${
            isRelease 
                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-100" 
                : "bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-100"
        }`}
      >
        {isRelease ? <CheckCircle2 size={14} /> : <RotateCcw size={14} />}
        {isRelease ? "Libérer (Vendeur)" : "Rembourser (Acheteur)"}
      </button>

      <ConfirmModal 
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleAction}
        loading={loading}
        variant={isRelease ? "success" : "warning"}
        title={isRelease ? "Libérer les fonds ?" : "Rembourser l'acheteur ?"}
        message={
            isRelease 
                ? "Êtes-vous sûr de vouloir LIBÉRER les fonds au vendeur ? Cette action est irréversible."
                : "Êtes-vous sûr de vouloir REMBOURSER l'acheteur ? Les fonds seront retournés sur son compte."
        }
        confirmText={isRelease ? "Oui, libérer" : "Oui, rembourser"}
      />
    </>
  );
}
