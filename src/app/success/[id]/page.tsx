import { db } from "@/db";
import { escrows } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2, ShoppingBag, ShieldCheck, Lock, ArrowLeft, AlertCircle } from "lucide-react";
import ShareZone from "@/components/ShareZone";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import Link from "next/link";

export default async function SuccessPage({ params }: { params: { id: string } }) {
  const session = await auth.api.getSession({
    headers: headers(),
  }).catch(() => null);

  if (!session) {
    redirect("/auth");
  }

  const escrow = await db.query.escrows.findFirst({
    where: eq(escrows.id, params.id),
  });

  if (!escrow) {
    notFound();
  }

  // 1. SÉCURITÉ : Vérifier que l'utilisateur connecté est bien le VENDEUR de cet escrow
  if (escrow.vendeurId !== session.user.id) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl text-center space-y-4">
          <div className="flex justify-center text-red-500">
            <Lock size={48} />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Accès Refusé</h1>
          <p className="text-slate-500 text-sm">
            Vous n'avez pas l'autorisation de consulter les détails de ce lien sécurisé.
          </p>
          <Link href="/dashboard" className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold text-sm">
            Retour au Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // 2. SÉCURITÉ : Empêcher de partager un lien déjà payé ou traité
  if (escrow.status !== "PENDING") {
    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl text-center space-y-6 border border-slate-100">
            <div className="flex justify-center text-indigo-600">
              <AlertCircle size={64} />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-slate-900">Lien déjà traité</h1>
              <p className="text-slate-500 text-sm leading-relaxed">
                Ce lien de paiement a déjà été utilisé par un acheteur. Vous pouvez suivre l'avancement de cette vente directement sur votre tableau de bord.
              </p>
            </div>
            <Link href="/dashboard" className="inline-block w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold transition-all hover:bg-indigo-700">
              Consulter mon Dashboard
            </Link>
          </div>
        </div>
      );
  }

  // URL du lien de paiement (à adapter selon le domaine final)
  const baseUrl = process.env.BETTER_AUTH_URL || "http://localhost:3000";
  const checkoutUrl = `${baseUrl}/checkout/${escrow.id}`;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-md mx-auto mb-6">
        <Link 
          href="/dashboard" 
          className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-bold transition-colors group"
        >
          <div className="p-2 bg-white rounded-xl shadow-sm border border-slate-100 group-hover:bg-indigo-50 transition-colors">
            <ArrowLeft size={20} />
          </div>
          Tableau de Bord
        </Link>
      </div>

      <div className="max-w-md mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
        
        {/* En-tête Succès */}
        <div className="bg-green-600 p-8 text-white text-center">
          <div className="flex justify-center mb-3">
            <CheckCircle2 size={56} className="text-green-200" />
          </div>
          <h1 className="text-2xl font-bold">Lien de paiement prêt !</h1>
          <p className="text-green-100 text-sm mt-1">Sécurisé par Safe-Deal Bénin</p>
        </div>

        <div className="p-8 space-y-8">
          {/* Détails du colis */}
          <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="bg-white p-3 rounded-xl shadow-sm">
              <ShoppingBag size={24} className="text-indigo-600" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Colis</h3>
              <p className="font-bold text-slate-900">{escrow.titre}</p>
              <p className="text-2xl font-black text-indigo-600 mt-1">
                {Number(escrow.montant).toLocaleString()} <span className="text-sm">FCFA</span>
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-700">Partager le lien sécurisé</h3>
            <p className="text-xs text-slate-500 italic">
              Envoyez ce lien à votre acheteur. Il pourra payer par MoMo (MTN ou Moov).
            </p>
            
            {/* Zone de partage (Composant Client) */}
            <ShareZone url={checkoutUrl} titre={escrow.titre} montant={Number(escrow.montant)} />
          </div>

          {/* Garanties */}
          <div className="pt-6 border-t border-slate-100 grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase">
              <ShieldCheck size={16} className="text-green-500" />
              Argent Protégé
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase">
              <ShieldCheck size={16} className="text-green-500" />
              Lutte Anti-Fraude
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 text-center">
        <Link href="/creer-lien" className="text-sm font-bold text-indigo-600 hover:underline">
          Créer un autre lien
        </Link>
      </div>
    </div>
  );
}
