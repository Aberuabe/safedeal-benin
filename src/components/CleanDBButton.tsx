"use client";

import { cleanDatabaseAction } from "@/app/actions";
import { Database, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function CleanDBButton() {
  const [loading, setLoading] = useState(false);

  const handleClean = async () => {
    if (!confirm("ATTENTION : Cela va supprimer TOUTES les données (utilisateurs, liens, etc.). Continuer ?")) return;

    setLoading(true);
    try {
      await cleanDatabaseAction();
      toast.success("Base de données nettoyée.");
    } catch (error: any) {
      toast.error("Erreur lors du nettoyage.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleClean}
      disabled={loading}
      className="flex items-center gap-3 w-full p-3 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-xl font-medium transition-all text-xs border border-dashed border-slate-200 mt-4"
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : <Database size={16} />}
      Nettoyer la DB (Mode Test)
    </button>
  );
}
