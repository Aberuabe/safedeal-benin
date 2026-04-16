"use client";

import { verifyKYCAction } from "@/app/actions";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function VerifyKYCButton({ userId, approve }: { userId: string, approve: boolean }) {
  const [loading, setLoading] = useState(false);

  const handleAction = async () => {
    setLoading(true);
    try {
      const result = await verifyKYCAction(userId, approve);
      if (result.success) {
        toast.success(approve ? "Utilisateur certifié avec succès" : "Demande de certification rejetée");
      }
    } catch (error: any) {
      toast.error(error.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  if (approve) {
    return (
      <button
        onClick={handleAction}
        disabled={loading}
        className="flex-grow flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50 text-xs"
      >
        {loading ? <Loader2 className="animate-spin" size={16} /> : <CheckCircle2 size={16} />}
        Approuver
      </button>
    );
  }

  return (
    <button
      onClick={handleAction}
      disabled={loading}
      className="flex-grow flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold py-3 rounded-xl transition-all disabled:opacity-50 text-xs"
    >
      {loading ? <Loader2 className="animate-spin" size={16} /> : <XCircle size={16} />}
      Rejeter
    </button>
  );
}
