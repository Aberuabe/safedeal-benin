import { db } from "@/db";
import { escrows, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { ShieldCheck, ShoppingBag, Lock, Info, XCircle, Clock } from "lucide-react";
import Link from "next/link";
import CheckoutForm from "@/components/CheckoutForm";

import { Metadata } from "next";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const escrow = await db.query.escrows.findFirst({
    where: eq(escrows.id, params.id),
  });

  if (!escrow) return { title: "Lien non trouvé - Safe-Deal" };

  const montantFormatted = Number(escrow.montant).toLocaleString();
  
  return {
    title: `Payer ${montantFormatted} FCFA pour ${escrow.titre}`,
    description: "Paiement sécurisé via Safe-Deal Bénin. L'argent est bloqué jusqu'à la livraison.",
    openGraph: {
      title: `Paiement Sécurisé : ${escrow.titre}`,
      description: `Montant : ${montantFormatted} FCFA. Cliquez pour payer via MoMo en toute sécurité.`,
      images: ["/icon.svg"], // Utilise l'icône générée précédemment
    },
  };
}

export default async function CheckoutPage({ params }: { params: { id: string } }) {
  const escrow = await db.query.escrows.findFirst({
    where: eq(escrows.id, params.id),
    with: {
      vendeur: true,
    }
  });

  if (!escrow) {
    notFound();
  }

  // 1. VÉRIFICATION DU STATUT : Si déjà payé ou terminé
  if (escrow.status !== "PENDING") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl text-center space-y-6 border border-slate-100">
          <div className="flex justify-center text-orange-500">
            <XCircle size={64} />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-slate-900">Lien indisponible</h1>
            <p className="text-slate-500 text-sm leading-relaxed">
              Ce lien de paiement a déjà été utilisé ou la transaction est déjà en cours de sécurisation.
            </p>
          </div>
          <div className="bg-slate-50 p-4 rounded-2xl text-xs text-slate-400 italic">
            ID: {escrow.id} • Statut: {escrow.status}
          </div>
          <Link href="/" className="inline-block w-full bg-slate-900 text-white py-4 rounded-2xl font-bold transition-all hover:bg-black">
            Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-md mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
        
        {/* Header Paiement Sécurisé */}
        <div className="bg-slate-900 p-6 text-white">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">Paiement Sécurisé</h1>
              <p className="text-slate-400 text-xs">Safe-Deal Bénin - Tiers de Confiance</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Détails du Colis */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-500 uppercase">Récapitulatif</h3>
              <span className="bg-indigo-50 text-indigo-600 text-[10px] font-black px-2 py-1 rounded-full">DISPONIBLE</span>
            </div>
            
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4">
              <div className="bg-white p-3 rounded-xl shadow-sm">
                <ShoppingBag size={24} className="text-slate-600" />
              </div>
              <div className="flex-grow">
                <p className="font-bold text-slate-900">{escrow.titre}</p>
                <p className="text-xs text-slate-500 italic">Vendeur : {escrow.vendeur?.phone || "Utilisateur"}</p>
              </div>
            </div>

            <div className="flex justify-between items-center px-2">
              <span className="text-slate-600">Total à payer</span>
              <span className="text-2xl font-black text-slate-900">
                {Number(escrow.montant).toLocaleString()} <span className="text-sm">FCFA</span>
              </span>
            </div>
          </div>

          {/* Info Escrow */}
          <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex gap-3 items-start text-blue-700">
            <Info size={18} className="shrink-0 mt-0.5" />
            <p className="text-xs leading-relaxed">
              <b>Votre argent est protégé.</b> Il sera bloqué chez Safe-Deal et ne sera versé au vendeur que lorsque vous confirmerez avoir reçu le colis conforme.
            </p>
          </div>

          {/* Formulaire de Paiement (Composant Client) */}
          <CheckoutForm escrowId={params.id} />

          {/* Logos de confiance */}
          <div className="pt-4 border-t border-slate-100 flex justify-center items-center gap-6 opacity-40 grayscale">
             <span className="text-xs font-black">MTN MoMo</span>
             <span className="text-xs font-black">Moov Money</span>
             <span className="text-xs font-black">VISA / MASTERCARD</span>
          </div>
        </div>
      </div>

      <div className="mt-8 text-center text-slate-400 text-xs flex flex-col gap-2 items-center">
        <p>Transaction ID: {escrow.id}</p>
        <p className="max-w-[250px]">
          En payant, vous acceptez que les fonds soient bloqués jusqu'à la livraison.
        </p>
      </div>
    </div>
  );
}
