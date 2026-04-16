"use client";

import { deleteEscrowAction } from "@/app/actions";
import { Trash2, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import ConfirmModal from "./ConfirmModal";

export default function DeleteEscrowButton({ escrowId }: { escrowId: string }) {
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      const result = await deleteEscrowAction(escrowId);
      if (result.success) {
        toast.success("Lien supprimé avec succès");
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
        disabled={loading}
        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all disabled:opacity-50"
        title="Supprimer le lien"
      >
        <Trash2 size={16} />
      </button>

      <ConfirmModal 
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleDelete}
        loading={loading}
        title="Supprimer ce lien ?"
        message="Cette action est irréversible. Le lien de paiement ne sera plus utilisable par l'acheteur."
      />
    </>
  );
}
