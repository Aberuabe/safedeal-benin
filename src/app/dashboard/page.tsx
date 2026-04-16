import { auth } from "@/lib/auth";
import { db } from "@/db";
import { escrows, users, disputeMessages } from "@/db/schema";
import { eq, desc, and, not } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { 
  ShieldCheck, 
  Plus, 
  ArrowUpRight, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  LayoutDashboard,
  Wallet,
  Settings,
  ShoppingBag,
  Zap,
  MessageCircle
} from "lucide-react";
import Link from "next/link";
import PageTransition from "@/components/PageTransition";
import StatCard from "@/components/StatCard";
import LogoutButton from "@/components/LogoutButton";
import DeleteEscrowButton from "@/components/DeleteEscrowButton";
import CleanDBButton from "@/components/CleanDBButton";
import MarketingPackButton from "@/components/MarketingPackButton";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: headers(),
  }).catch(() => null);

  if (!session) {
    redirect("/auth");
  }

  const user = session.user;

  // Récupérer les infos complètes de l'utilisateur pour le plan
  const dbUser = await db.query.users.findFirst({
    where: eq(users.id, user.id)
  });

  if (dbUser?.isBanned) {
    redirect("/banned");
  }

  const isPro = dbUser?.plan === "PRO" && dbUser?.planStatus === "ACTIVE";

  // Récupérer les statistiques avec gestion d'erreur
  let userEscrows: any[] = [];
  try {
    userEscrows = await db.query.escrows.findMany({
      where: eq(escrows.vendeurId, user.id),
      with: {
        // Ajouter la récupération des messages non lus
        messages: {
            where: and(eq(disputeMessages.isRead, false), not(eq(disputeMessages.senderId, user.id)))
        }
      },
      orderBy: [desc(escrows.createdAt)],
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des transactions:", error);
  }

  const totalBlocked = userEscrows
    .filter(e => e.status === "PAID_LOCKED")
    .reduce((acc, curr) => acc + Number(curr.montant), 0);

  const totalReleasedNet = userEscrows
    .filter(e => e.status === "RELEASED")
    .reduce((acc, curr) => acc + (Number(curr.montant) - Number(curr.commission)), 0);

  return (
    <PageTransition>
      <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row pb-20 md:pb-0">
        {/* Sidebar - Desktop Uniquement */}
        <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 flex-col sticky top-0 h-screen">
          <div className="p-6 border-b border-slate-100 flex items-center gap-3">
            <ShieldCheck className="text-emerald-600" size={32} />
            <span className="font-black text-xl tracking-tight">Safe-Deal</span>
          </div>
          <nav className="flex-grow p-4 space-y-2">
            <Link href="/dashboard" className="flex items-center gap-3 p-3 bg-emerald-50 text-emerald-600 rounded-xl font-bold">
              <LayoutDashboard size={20} />
              Dashboard
            </Link>
            <Link href="/creer-lien" className="flex items-center gap-3 p-3 text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 rounded-xl font-medium transition-all">
              <Plus size={20} />
              Nouveau Lien
            </Link>
            <Link href="/dashboard/profile" className="flex items-center gap-3 p-3 text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 rounded-xl font-medium transition-all">
              <Settings size={20} />
              Profil & Retrait
            </Link>

            {dbUser?.role === "ADMIN" && (
              <>
                <Link href="/dashboard/admin" className="flex items-center gap-3 p-3 text-red-600 hover:bg-red-50 rounded-xl font-bold transition-all mt-4 border border-red-100">
                    <ShieldCheck size={20} />
                    Administration
                </Link>
                <CleanDBButton />
              </>
            )}
          </nav>
          <div className="p-4 border-t border-slate-100 space-y-2">
            <div className="flex items-center gap-3 p-3 text-slate-400">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs overflow-hidden ${isPro ? 'bg-amber-100 text-amber-600 ring-2 ring-amber-200' : 'bg-emerald-100 text-emerald-600'}`}>
                {user.image ? (
                    <img src={user.image} alt={user.name || ""} className="w-full h-full object-cover" />
                ) : (
                    user.name?.charAt(0) || "U"
                )}
              </div>
              <div className="flex-grow min-w-0">
                <div className="flex items-center gap-1.5">
                    <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
                    {isPro && <Zap size={10} className="text-amber-500 fill-amber-500" />}
                </div>
                <p className="text-[10px] truncate">{user.email}</p>
              </div>
            </div>
            <div className="px-3 pb-2">
              <LogoutButton />
            </div>
          </div>
        </aside>

        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-slate-100 p-4 sticky top-0 z-30 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-emerald-600" size={24} />
            <span className="font-black text-lg tracking-tighter">Safe-Deal</span>
          </div>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs overflow-hidden ${isPro ? 'bg-amber-100 text-amber-600 ring-2 ring-amber-200' : 'bg-emerald-100 text-emerald-600'}`}>
            {user.image ? (
                <img src={user.image} alt={user.name || ""} className="w-full h-full object-cover" />
            ) : (
                user.name?.charAt(0) || "U"
            )}
          </div>
        </header>

        {/* Navigation Basse - Mobile Uniquement */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-3 z-40 flex justify-between items-center text-slate-400">
          <Link href="/" className="flex flex-col items-center gap-1">
            <ShieldCheck size={20} />
            <span className="text-[10px] font-bold">Accueil</span>
          </Link>
          <Link href="/dashboard" className="flex flex-col items-center gap-1 text-emerald-600">
            <LayoutDashboard size={20} />
            <span className="text-[10px] font-bold">Dashboard</span>
          </Link>
          <Link href="/creer-lien" className="flex flex-col items-center gap-1">
            <Plus size={20} />
            <span className="text-[10px] font-bold">Nouveau</span>
          </Link>
          <Link href="/dashboard/profile" className="flex flex-col items-center gap-1">
            <Settings size={20} />
            <span className="text-[10px] font-bold">Profil</span>
          </Link>
        </nav>

        {/* Main Content */}
        <main className="flex-grow p-4 md:p-8 space-y-6 md:space-y-8">
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-slate-900">Tableau de Bord</h1>
              <p className="text-slate-500 text-xs md:text-sm">Gérez vos ventes sécurisées au Bénin 🇧🇯</p>
            </div>
            <Link 
              href="/creer-lien"
              className="hidden md:flex bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-2xl font-bold items-center justify-center gap-2 shadow-lg shadow-emerald-100 transition-all"
            >
              <Plus size={20} />
              Créer un lien
            </Link>
          </header>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            <StatCard 
              icon={<Clock className="text-amber-500" />}
              label="Argent Bloqué"
              value={`${totalBlocked.toLocaleString()} FCFA`}
              description="En attente de livraison"
              color="amber"
            />
            <StatCard 
              icon={<Wallet className="text-emerald-500" />}
              label="Total Encaissé"
              value={`${Math.round(totalReleasedNet).toLocaleString()} FCFA`}
              description="Montant net reçu"
              color="emerald"
            />
            <StatCard 
              icon={<LayoutDashboard className="text-indigo-500" />}
              label="Transactions"
              value={userEscrows.length.toString()}
              description="Total créés"
              color="indigo"
            />
          </div>

          {/* Transactions Section */}
          <div className="bg-white rounded-2xl md:rounded-3xl shadow-sm border border-slate-100 overflow-hidden mb-4">
            <div className="p-4 md:p-6 border-b border-slate-50 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm md:text-base">Transactions Récentes</h3>
            </div>
            
            {/* Vue Mobile : Cartes */}
            <div className="md:hidden divide-y divide-slate-50">
              {userEscrows.length === 0 ? (
                <div className="px-6 py-16 text-center space-y-4">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                    <ShoppingBag className="text-slate-300" size={32} />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Aucune vente pour le moment</p>
                    <p className="text-xs text-slate-400 mt-1">Créez votre premier lien pour sécuriser une vente.</p>
                  </div>
                  <Link href="/creer-lien" className="inline-flex bg-emerald-600 text-white px-6 py-2 rounded-xl text-xs font-bold shadow-lg shadow-emerald-100">
                    Démarrer maintenant
                  </Link>
                </div>
              ) : (
                userEscrows.map((escrow) => (
                  <div key={escrow.id} className="p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="max-w-[60%]">
                        <p className="font-bold text-slate-900 text-sm truncate">{escrow.titre}</p>
                        <p className="text-[10px] text-slate-400">{new Date(escrow.createdAt!).toLocaleDateString('fr-FR')}</p>
                      </div>
                      <StatusBadge status={escrow.status || "PENDING"} unreadCount={escrow.messages?.length || 0} />
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <p className="font-black text-emerald-600 text-base">{Number(escrow.montant).toLocaleString()} FCFA</p>
                      <div className="flex items-center gap-2">
                        {escrow.status === "PENDING" && (
                          <DeleteEscrowButton escrowId={escrow.id} />
                        )}
                        <Link 
                          href={escrow.status === "PENDING" ? `/success/${escrow.id}` : `/success-payment/${escrow.id}`} 
                          className="bg-slate-50 px-3 py-1.5 rounded-lg text-[10px] font-black text-indigo-600 uppercase"
                        >
                          Détails
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Vue Desktop : Tableau */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/50 text-slate-400 text-[10px] uppercase tracking-widest font-bold">
                    <th className="px-6 py-4">Colis</th>
                    <th className="px-6 py-4">Montant</th>
                    <th className="px-6 py-4">Statut</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {userEscrows.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-400 text-sm">
                        Aucune transaction pour le moment.
                      </td>
                    </tr>
                  ) : (
                    userEscrows.map((escrow) => (
                      <tr key={escrow.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-900 text-sm">{escrow.titre}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-bold text-emerald-600 text-sm">{Number(escrow.montant).toLocaleString()} FCFA</p>
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={escrow.status || "PENDING"} unreadCount={escrow.messages?.length || 0} />
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-xs text-slate-500">{new Date(escrow.createdAt!).toLocaleDateString('fr-FR')}</p>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {escrow.status === "PENDING" && (
                              <>
                                <a 
                                  href={`https://wa.me/?text=${encodeURIComponent(`🛡️ *Safe-Deal Bénin*\n\nSalut ! Voici le lien sécurisé pour régler ton achat de *${escrow.titre}* (${Number(escrow.montant).toLocaleString()} FCFA) :\n\n👉 ${process.env.BETTER_AUTH_URL}/checkout/${escrow.id}`)}`}
                                  target="_blank"
                                  className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                                  title="Partager sur WhatsApp"
                                >
                                  <MessageCircle size={16} />
                                </a>
                                <DeleteEscrowButton escrowId={escrow.id} />
                              </>
                            )}
                            <Link 
                              href={escrow.status === "PENDING" ? `/success/${escrow.id}` : `/success-payment/${escrow.id}`} 
                              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline"
                            >
                              Détails <ArrowUpRight size={14} />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Marketing Pack Section */}
          <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-3xl p-6 md:p-8 text-white shadow-xl shadow-indigo-100">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-sm">
                <ShoppingBag size={40} className="text-white" />
              </div>
              <div className="flex-grow text-center md:text-left space-y-2">
                <h3 className="text-xl font-bold">Pack Marketing WhatsApp</h3>
                <p className="text-indigo-100 text-sm max-w-xl">
                  Boostez vos ventes ! Téléchargez nos visuels officiels Safe-Deal pour rassurer vos clients sur WhatsApp et Facebook.
                </p>
              </div>
              <MarketingPackButton />
            </div>
          </div>
        </main>
      </div>
    </PageTransition>
  );
}

function StatusBadge({ status, unreadCount = 0 }: { status: string, unreadCount?: number }) {
  const configs: Record<string, { label: string, class: string, icon: any }> = {
    PENDING: { label: "Lien Créé", class: "bg-slate-100 text-slate-600", icon: Clock },
    PAID_LOCKED: { label: "Argent Bloqué", class: "bg-orange-100 text-orange-600", icon: ShieldCheck },
    RELEASED: { label: "Terminé", class: "bg-green-100 text-green-600", icon: CheckCircle2 },
    DISPUTED: { label: "Litige", class: "bg-red-100 text-red-600", icon: AlertCircle },
  };

  const config = configs[status] || configs.PENDING;
  const Icon = config.icon;

  return (
    <div className="flex items-center gap-2">
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight ${config.class}`}>
        <Icon size={12} />
        {config.label}
        </span>
        {unreadCount > 0 && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[8px] font-black text-white animate-pulse shadow-lg shadow-red-200">
                {unreadCount}
            </span>
        )}
    </div>
  );
}
