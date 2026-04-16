import { auth } from "@/lib/auth";
import { db } from "@/db";
import { escrows, users } from "@/db/schema";
import { eq, sum, and } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { 
  User, 
  ShieldCheck, 
  CreditCard, 
  Smartphone, 
  ChevronRight,
  Zap,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Star
} from "lucide-react";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import PageTransition from "@/components/PageTransition";
import PricingPlans from "@/components/PricingPlans";
import MomoUpdateForm from "@/components/MomoUpdateForm";
import KYCModal from "@/components/KYCModal";
import ProfileImageUploader from "@/components/ProfileImageUploader";

export default async function ProfilePage() {
  const session = await auth.api.getSession({
    headers: headers(),
  }).catch(() => null);

  if (!session) {
    redirect("/auth");
  }

  const user = await db.query.users.findFirst({
    where: eq(users.id, session.user.id),
  });

  if (!user) redirect("/auth");

  const isVerified = user.isVerified;
  const isPro = user.plan === "PRO" && user.planStatus === "ACTIVE";
  const isVerifiedPro = isVerified && isPro;

  return (
    <PageTransition>
      <div className="min-h-screen bg-slate-50 p-4 md:p-8 pb-24">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Header Mobile/Nav */}
          <div className="flex items-center justify-between">
            <Link href="/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-bold transition-colors">
              <ArrowLeft size={20} />
              <span className="hidden md:inline">Retour au Dashboard</span>
            </Link>
            <div className="bg-white px-4 py-2 rounded-full border border-slate-100 shadow-sm flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isVerifiedPro ? 'bg-indigo-500 animate-pulse' : 'bg-slate-300'}`}></div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                    {isVerifiedPro ? 'Statut : Vendeur Certifié Pro' : 'Statut : Standard'}
                </span>
            </div>
          </div>

          {/* Section Profil & Identité */}
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
            <div className="bg-gradient-to-r from-slate-900 to-indigo-900 p-12 text-center text-white relative">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                    <div className="absolute top-0 left-0 w-full h-full" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
                </div>

                <div className="relative z-10 space-y-4">
                    <ProfileImageUploader initialImage={user.image} isVerifiedPro={isVerifiedPro} />
                    <div>
                        <h1 className="text-2xl font-black">{user.name}</h1>
                        <p className="text-indigo-200 text-sm font-medium">{user.email}</p>
                    </div>
                </div>
            </div>

            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Colonne 1 : Retrait MoMo */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                            <Smartphone size={20} />
                        </div>
                        <h2 className="font-bold text-slate-800">Numéro de Retrait MoMo</h2>
                    </div>
                    <MomoUpdateForm currentNumber={user.momoNumber} />
                </div>

                {/* Colonne 2 : Certification KYC */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                            <ShieldCheck size={20} />
                        </div>
                        <h2 className="font-bold text-slate-800">Certification d'Identité</h2>
                    </div>
                    
                    <KYCModal status={user.kycStatus || "NONE"} />
                </div>
            </div>
          </div>

          {/* Section Abonnement (L'idée de conception PRO) */}
          <section className="space-y-6">
            <div className="text-center space-y-2">
                <h2 className="text-2xl font-black text-slate-900 flex items-center justify-center gap-2">
                    <Zap className="text-amber-500 fill-amber-500" size={24} />
                    Plan Vendeur PRO
                </h2>
                <p className="text-slate-500 text-sm max-w-lg mx-auto">
                    Réduisez vos frais de service à 1% et obtenez le badge bleu de certification pour rassurer vos clients.
                </p>
            </div>

            {!isVerified ? (
                /* ÉTAPE BLOQUANTE : KYC NON FAIT */
                <div className="bg-slate-900 rounded-[2.5rem] p-12 text-center text-white relative overflow-hidden shadow-2xl shadow-slate-200">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                        <Lock size={120} />
                    </div>
                    <div className="relative z-10 space-y-6">
                        <div className="bg-white/10 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-white/20">
                            <ShieldCheck size={32} className="text-emerald-400" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-xl font-bold">Vérification requise</h3>
                            <p className="text-slate-400 text-sm max-w-md mx-auto leading-relaxed">
                                Pour passer au plan **PRO** et obtenir votre badge bleu, vous devez d'abord certifier votre identité (KYC). C'est une obligation pour la sécurité de la communauté.
                            </p>
                        </div>
                        <div className="flex items-center justify-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-500">
                            <div className="flex items-center gap-2 text-emerald-400">
                                <span className="w-6 h-6 rounded-full border-2 border-emerald-400 flex items-center justify-center">1</span>
                                KYC
                            </div>
                            <ChevronRight size={14} />
                            <div className="flex items-center gap-2 opacity-30">
                                <span className="w-6 h-6 rounded-full border-2 border-white flex items-center justify-center">2</span>
                                Abonnement
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                /* ÉTAPE DÉBLOQUÉE : KYC FAIT -> ON MONTRE LES PLANS */
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-center justify-center gap-3 text-emerald-700 mx-auto max-w-fit px-8">
                        <CheckCircle2 size={18} />
                        <span className="text-xs font-bold uppercase tracking-widest">Identité vérifiée. Vous pouvez passer PRO !</span>
                    </div>
                    <PricingPlans currentPlan={user.plan} />
                </div>
            )}
          </section>

          {/* Logout Button */}
          <div className="pt-8 border-t border-slate-200 flex justify-center">
            <LogoutButton />
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
