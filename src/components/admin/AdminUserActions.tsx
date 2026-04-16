"use client";

import { useState } from "react";
import { Ban, ShieldCheck, Loader2 } from "lucide-react";
import { toggleUserBanAction, toggleUserRoleAction } from "@/app/actions";
import { toast } from "sonner";

export default function AdminUserActions({ 
    userId, 
    isBanned, 
    role 
}: { 
    userId: string, 
    isBanned: boolean, 
    role: string 
}) {
    const [loading, setLoading] = useState(false);

    const handleBan = async () => {
        let reason = "";
        if (!isBanned) {
            reason = prompt("Motif de la suspension (Sera envoyé par email) :", "Violation des conditions d'utilisation") || "";
            if (!reason) return; // Annuler si pas de motif
        } else {
            if (!confirm("Voulez-vous vraiment débloquer cet utilisateur ?")) return;
        }

        setLoading(true);
        try {
            await toggleUserBanAction(userId, reason);
            toast.success(isBanned ? "Utilisateur débloqué" : "Utilisateur banni et notifié par email");
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleRole = async () => {
        const targetRole = role === "ADMIN" ? "USER" : "ADMIN";
        if (!confirm(`Promouvoir cet utilisateur au rang ${targetRole} ?`)) return;
        setLoading(true);
        try {
            await toggleUserRoleAction(userId);
            toast.success(`Rôle mis à jour : ${targetRole}`);
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-end gap-2">
            <button 
                onClick={handleToggleRole}
                disabled={loading}
                className={`p-2 rounded-lg transition-all ${role === 'ADMIN' ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-400 hover:text-indigo-600'}`}
                title="Changer le rôle"
            >
                {loading ? <Loader2 className="animate-spin" size={16} /> : <ShieldCheck size={16} />}
            </button>
            <button 
                onClick={handleBan}
                disabled={loading}
                className={`p-2 rounded-lg transition-all ${isBanned ? 'bg-black text-white' : 'bg-slate-100 text-slate-400 hover:text-red-600'}`}
                title={isBanned ? "Débloquer" : "Bannir"}
            >
                {loading ? <Loader2 className="animate-spin" size={16} /> : <Ban size={16} />}
            </button>
        </div>
    );
}
