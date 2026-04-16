"use client";

import { useState } from "react";
import { Star, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { submitReviewAction } from "@/app/actions";

export default function ReviewForm({ escrowId, vendeurId }: { escrowId: string, vendeurId: string }) {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (rating === 0) {
            toast.error("Veuillez donner une note entre 1 et 5 étoiles.");
            return;
        }

        setLoading(true);
        try {
            const result = await submitReviewAction(escrowId, vendeurId, rating, comment);
            if (result.success) {
                toast.success("Merci pour votre avis !");
                setSubmitted(true);
            }
        } catch (error: any) {
            toast.error(error.message || "Erreur lors de l'envoi de l'avis");
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-3xl text-center space-y-2">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Star size={24} fill="currentColor" />
                </div>
                <p className="font-bold text-emerald-900">Avis enregistré !</p>
                <p className="text-xs text-emerald-700">Votre retour aide la communauté Safe-Deal à identifier les meilleurs vendeurs.</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-6">
            <div className="text-center space-y-1">
                <h3 className="font-black text-slate-900">Notez votre expérience</h3>
                <p className="text-xs text-slate-500 font-medium">Comment s'est passée la transaction avec ce vendeur ?</p>
            </div>

            <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className={`p-2 transition-all transform hover:scale-110 ${
                            star <= rating ? "text-amber-400" : "text-slate-200"
                        }`}
                    >
                        <Star size={32} fill={star <= rating ? "currentColor" : "none"} strokeWidth={2.5} />
                    </button>
                ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Un petit commentaire ? (Optionnel)"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-emerald-500 resize-none h-24"
                />
                <button
                    disabled={loading || rating === 0}
                    className="w-full bg-slate-900 hover:bg-black text-white font-black py-4 rounded-2xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                    Envoyer mon avis
                </button>
            </form>
        </div>
    );
}
