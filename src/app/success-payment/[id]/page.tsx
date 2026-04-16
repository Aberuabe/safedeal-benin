import { db } from "@/db";
import { escrows, disputeMessages } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { notFound } from "next/navigation";
import { ShieldCheck, Package, Truck, MessageCircle, CheckCircle, ArrowLeft, AlertCircle } from "lucide-react";
import Link from "next/link";
import ReleaseFundsButton from "@/components/ReleaseFundsButton";
import DisputeButton from "@/components/DisputeButton";
import DisputeChat from "@/components/DisputeChat";
import ReviewForm from "@/components/ReviewForm";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export default async function PaymentSuccessPage({ params }: { params: { id: string } }) {
  const session = await auth.api.getSession({
    headers: headers(),
  }).catch(() => null);

  const escrow = await db.query.escrows.findFirst({
    where: eq(escrows.id, params.id),
    with: {
      vendeur: true
    }
  });

  if (!escrow) {
    notFound();
  }

  // Récupérer les messages du litige
  const messages = await db.query.disputeMessages.findMany({
    where: eq(disputeMessages.escrowId, escrow.id),
    orderBy: [desc(disputeMessages.createdAt)]
  });

  const isSeller = session?.user?.id === escrow.vendeurId;
  const isReleased = escrow.status === "RELEASED";
  const isDisputed = escrow.status === "DISPUTED";
  const isPaid = escrow.status === "PAID_LOCKED" || isReleased || isDisputed;

  const currentRole = session?.user?.role === "ADMIN" ? "ADMIN" : isSeller ? "SELLER" : "BUYER";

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

      <div className="max-w-md mx-auto space-y-6">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
          
          {/* Header Succès Paiement */}
          <div className={`p-8 text-white text-center transition-colors duration-500 ${
              isDisputed ? 'bg-red-500' : isReleased ? 'bg-emerald-600' : isPaid ? 'bg-indigo-600' : 'bg-amber-500'
          }`}>
            <div className="flex justify-center mb-4">
              <div className="bg-white/20 p-4 rounded-full backdrop-blur-sm">
                <ShieldCheck size={48} className="text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold">
              {isDisputed ? "Litige en cours" : isReleased ? (isSeller ? "Vente Terminée !" : "Achat Terminé !") : isPaid ? (isSeller ? "Paiement Reçu !" : "Paiement Confirmé !") : "En attente..."}
            </h1>
            <p className="text-indigo-100 text-sm mt-2 leading-relaxed font-medium">
              {isDisputed 
                ? (isSeller ? "Le paiement est bloqué suite à un litige ouvert par l'acheteur." : "Vos fonds sont bloqués en attente de médiation.")
                : isReleased 
                  ? (isSeller ? `Les ${Number(escrow.montant - escrow.commission).toLocaleString()} FCFA ont été virés sur votre MoMo.` : "Le vendeur a reçu ses fonds. Merci pour votre confiance.")
                  : isPaid 
                    ? (isSeller ? "L'argent est bloqué en toute sécurité. Vous pouvez envoyer le colis." : "Votre argent est sécurisé par Safe-Deal. Attendez votre colis.")
                    : "Le processus de paiement est en cours de validation."
              }
            </p>
          </div>

          <div className="p-8 space-y-8">
            
            {/* Timeline Prochaines Étapes */}
            <div className="space-y-6">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider text-center">Suivi de transaction</h3>
              
              <div className="space-y-4">
                <StepItem 
                  icon={<Package size={20} className={isPaid ? "text-indigo-600" : "text-amber-600"} />}
                  title={isSeller ? "Paiement Sécurisé" : "Paiement Reçu"}
                  description={isPaid ? (isSeller ? "L'argent de l'acheteur est bloqué par Safe-Deal." : "L'argent a été encaissé et mis sous séquestre.") : "Attente de confirmation MoMo."}
                  active={!isPaid}
                  completed={isPaid}
                />
                <StepItem 
                  icon={<Truck size={20} className={isReleased ? "text-emerald-600" : isPaid ? "text-indigo-600" : "text-slate-400"} />}
                  title={isSeller ? "Expédition & Livraison" : "Livraison & Vérification"}
                  description={isReleased ? (isSeller ? "L'acheteur a validé la réception." : "Vous avez confirmé la réception du colis.") : isPaid ? (isSeller ? "Livrez le colis à l'acheteur pour débloquer les fonds." : "Le vendeur expédie votre colis. Vérifiez-le dès réception.") : "En attente du paiement."}
                  active={isPaid && !isReleased}
                  completed={isReleased}
                />
              </div>
            </div>

            {/* Zone d'action de déblocage / Litige */}
            <div className="pt-4 border-t border-slate-100">
              {isDisputed ? (
                <div className="bg-red-50 p-6 rounded-2xl border border-red-100 space-y-3 text-center">
                  <div className="flex justify-center text-red-500">
                      <AlertCircle size={32} />
                  </div>
                  <h4 className="font-bold text-red-900">{isSeller ? "Un litige a été ouvert" : "Procédure de litige ouverte"}</h4>
                  <p className="text-xs text-red-700 leading-relaxed font-medium">
                      {isSeller 
                        ? `L'acheteur a ouvert un litige. Veuillez le contacter pour résoudre le problème. Sans résolution avant le ${new Date(escrow.disputeAutoResolveAt!).toLocaleString()}, l'arbitrage sera engagé.`
                        : `Le vendeur a été notifié. Sans réponse de sa part sous 48h (avant le ${new Date(escrow.disputeAutoResolveAt!).toLocaleString()}), vous serez remboursé.`
                      }
                  </p>
                </div>
              ) : isReleased ? (
                <div className="space-y-6">
                  <div className="text-center space-y-2">
                    <div className="inline-flex items-center gap-2 text-emerald-600 font-bold">
                      <CheckCircle size={20} /> {isSeller ? "Vente Clôturée" : "Transaction Clôturée"}
                    </div>
                    <p className="text-xs text-slate-400 font-medium">{isSeller ? "L'argent est sur votre compte. À bientôt !" : "Merci d'avoir utilisé Safe-Deal pour sécuriser votre achat."}</p>
                  </div>

                  {!isSeller && (
                      <ReviewForm escrowId={escrow.id} vendeurId={escrow.vendeurId!} />
                  )}
                </div>
              ) : isPaid ? (                <div className="space-y-4 text-center">
                  {!isSeller ? (
                    <>
                      <p className="text-xs text-slate-500 font-bold uppercase mb-2">Dès que vous avez le colis :</p>
                      <ReleaseFundsButton escrowId={escrow.id} />
                      <div className="pt-4 border-t border-slate-50">
                          <DisputeButton escrowId={escrow.id} />
                      </div>
                    </>
                  ) : (
                    <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 space-y-2">
                      <p className="text-emerald-800 font-bold text-sm">Action Requise : Expédition</p>
                      <p className="text-xs text-emerald-700 leading-relaxed">
                        L'acheteur a payé. Expédiez le colis maintenant. Les fonds seront libérés dès qu'il confirmera la réception.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 text-amber-800 text-xs text-center italic font-medium">
                  La page s'actualisera automatiquement dès que le paiement sera confirmé.
                </div>
              )}
            </div>

            {/* Infos Contact Acheteur (Visible pour le Vendeur) */}
            {isSeller && escrow.buyerPhone && (
                <div className="bg-white border border-indigo-50 p-6 rounded-2xl shadow-sm space-y-3">
                    <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest">Coordonnées de l'acheteur</p>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Smartphone size={16} className="text-slate-400" />
                            <span className="text-sm font-bold text-slate-700">{escrow.buyerPhone}</span>
                        </div>
                        <a 
                            href={`https://wa.me/${escrow.buyerPhone.replace(/\+/g, '')}`} 
                            target="_blank"
                            className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg uppercase hover:bg-indigo-100 transition-colors"
                        >
                            WhatsApp
                        </a>
                    </div>
                </div>
            )}

            {/* Action WhatsApp */}
            {!isReleased && !isDisputed && (
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4 text-center">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
                  {isSeller ? "Informer l'acheteur ?" : "Informer le vendeur ?"}
                </p>
                <a 
                  href={isSeller 
                      ? `https://wa.me/${escrow.buyerPhone?.replace(/\+/g, '') || escrow.phone}?text=${encodeURIComponent(`Salut ! J'ai bien reçu la notification de paiement Safe-Deal pour *${escrow.titre}*. Je prépare l'envoi du colis !`)}`
                      : `https://wa.me/${escrow.vendeur?.phone?.replace(/\+/g, '')}?text=${encodeURIComponent(`Salut ! Je viens de payer *${Number(escrow.montant).toLocaleString()} FCFA* pour *${escrow.titre}* via Safe-Deal. L'argent est bloqué en sécurité. Peux-tu m'envoyer le colis ?`)}`
                  }
                  target="_blank"
                  className="inline-flex items-center gap-2 bg-[#25D366] text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg shadow-green-100 hover:scale-105 transition-transform"
                >
                  <MessageCircle size={18} />
                  Envoyer un WhatsApp
                </a>
              </div>
            )}

            {/* Lien Accueil */}
            <div className="text-center pt-4">
              <Link href="/" className="text-xs font-bold text-slate-400 hover:text-indigo-600 uppercase tracking-widest transition-colors">
                Retour à l'accueil
              </Link>
            </div>
          </div>
        </div>

        {/* Chat de litige - S'affiche si litige ouvert */}
        {isDisputed && (
          <DisputeChat 
            escrowId={escrow.id} 
            initialMessages={messages.reverse()} 
            currentRole={currentRole} 
            currentUserEmail={session?.user?.email || escrow.buyerEmail}
          />
        )}
      </div>
    </div>
  );
}

function StepItem({ icon, title, description, active, completed }: { icon: React.ReactNode, title: string, description: string, active: boolean, completed: boolean }) {
  return (
    <div className={`flex gap-4 p-4 rounded-2xl border ${completed ? 'bg-green-50/30 border-green-100' : active ? 'bg-indigo-50/50 border-indigo-100' : 'bg-white border-slate-100 opacity-60'}`}>
      <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${completed ? 'bg-green-100 shadow-sm' : active ? 'bg-white shadow-sm' : 'bg-slate-50'}`}>
        {icon}
      </div>
      <div>
        <h4 className="font-bold text-slate-900 text-sm">{title}</h4>
        <p className="text-xs text-slate-500 leading-relaxed mt-1">{description}</p>
      </div>
    </div>
  );
}
