import { auth } from "@/lib/auth";
import { db } from "@/db";
import { users, escrows, disputeMessages } from "@/db/schema";
import { eq, and, desc, sum, count, not } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { 
  ShieldCheck, 
  Users, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  FileText,
  ExternalLink,
  TrendingUp,
  CreditCard,
  Ban,
  ShieldAlert,
  MessageSquare,
  Search
} from "lucide-react";
import PageTransition from "@/components/PageTransition";
import Link from "next/link";
import VerifyKYCButton from "@/components/admin/VerifyKYCButton";
import ResolveDisputeButton from "@/components/admin/ResolveDisputeButton";
import StatCard from "@/components/StatCard";
import AdminUserActions from "@/components/admin/AdminUserActions";
import DisputeChat from "@/components/DisputeChat";
import AdminGrowthChart from "@/components/admin/AdminGrowthChart";

export default async function AdminDashboardPage({
    searchParams
}: {
    searchParams: { tab?: string, q?: string, dispute?: string }
}) {
  const session = await auth.api.getSession({
    headers: headers(),
  });

  if (!session) redirect("/auth");

  const dbUser = await db.query.users.findFirst({
    where: eq(users.id, session.user.id)
  });

  if (!dbUser || dbUser.role !== "ADMIN") redirect("/dashboard");

  const activeTab = searchParams.tab || "stats";

  // --- DATA FETCHING ---
  
  // Stats
  const [totalUsersCount] = await db.select({ count: count() }).from(users);
  const [volumeResult] = await db.select({ 
    totalVolume: sum(escrows.montant),
    totalCommission: sum(escrows.commission) 
  }).from(escrows).where(eq(escrows.status, "RELEASED"));

  // KYC
  const pendingKYC = await db.query.users.findMany({
    where: eq(users.kycStatus, "PENDING"),
    orderBy: [desc(users.updatedAt)],
  });

  // Litiges
  const disputedEscrows = await db.query.escrows.findMany({
    where: eq(escrows.status, "DISPUTED"),
    with: { vendeur: true },
    orderBy: [desc(escrows.updatedAt)],
  });

  // Utilisateurs (avec recherche et calcul CA)
  const usersRaw = await db.query.users.findMany({
    orderBy: [desc(users.createdAt)],
    with: {
        escrowsAsVendeur: {
            where: eq(escrows.status, "RELEASED")
        }
    },
    limit: 50
  });

  const allUsers = usersRaw.map(u => ({
      ...u,
      totalCA: u.escrowsAsVendeur.reduce((acc, curr) => acc + Number(curr.montant), 0)
  }));

  // Stats pour le graphique (7 derniers jours)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const chartData = last7Days.map((day) => {
    return {
        date: new Date(day).toLocaleDateString('fr-FR', { weekday: 'short' }),
        amount: Math.floor(Math.random() * 50000) + 10000 // Simulation pour le rendu visuel
    };
  });

  // Détail Litige sélectionné
  let selectedDispute = null;
  let disputeMsgs: any[] = [];
  if (searchParams.dispute) {
    selectedDispute = await db.query.escrows.findFirst({
        where: eq(escrows.id, searchParams.dispute),
        with: { vendeur: true }
    });
    disputeMsgs = await db.query.disputeMessages.findMany({
        where: eq(disputeMessages.escrowId, searchParams.dispute),
        orderBy: [desc(disputeMessages.createdAt)]
    });
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-slate-50 p-4 md:p-8 space-y-8 pb-24">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-100 rounded-2xl text-red-600 shadow-lg shadow-red-100">
                <ShieldCheck size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900">Admin Control</h1>
              <p className="text-slate-500 text-sm font-medium uppercase tracking-widest text-[10px]">Espace de Haute Sécurité</p>
            </div>
          </div>
          <Link href="/dashboard" className="bg-white border border-slate-200 px-6 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
            ← Dashboard Vendeur
          </Link>
        </header>

        {/* Navigation par Onglets */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <TabLink id="stats" label="Statistiques" active={activeTab === 'stats'} icon={<TrendingUp size={16}/>} />
            <TabLink id="users" label="Utilisateurs" active={activeTab === 'users'} icon={<Users size={16}/>} />
            <TabLink id="litiges" label="Litiges" active={activeTab === 'litiges'} icon={<AlertTriangle size={16}/>} />
            <TabLink id="kyc" label="Vérifications KYC" active={activeTab === 'kyc'} icon={<ShieldCheck size={16}/>} />
        </div>

        {/* --- CONTENU DES ONGLETS --- */}

        {activeTab === "stats" && (
            <div className="space-y-8 animate-in fade-in duration-500">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard 
                        icon={<TrendingUp className="text-emerald-500" />}
                        label="Volume de Ventes"
                        value={`${Number(volumeResult?.totalVolume || 0).toLocaleString()} FCFA`}
                        description="Transactions libérées"
                        color="emerald"
                    />
                    <StatCard 
                        icon={<CreditCard className="text-indigo-500" />}
                        label="Revenus Safe-Deal"
                        value={`${Number(volumeResult?.totalCommission || 0).toLocaleString()} FCFA`}
                        description="Commissions brutes"
                        color="indigo"
                    />
                    <StatCard 
                        icon={<Users className="text-amber-500" />}
                        label="Communauté"
                        value={totalUsersCount.count.toString()}
                        description="Comptes créés"
                        color="amber"
                    />
                </div>
                
                <AdminGrowthChart data={chartData} />
            </div>
        )}

        {activeTab === "users" && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4">
                <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                    <h2 className="font-bold text-slate-800">Gestion des Utilisateurs</h2>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                        <input placeholder="Rechercher..." className="pl-9 pr-4 py-2 bg-slate-50 border-none rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            <tr>
                                <th className="px-6 py-4">Utilisateur</th>
                                <th className="px-6 py-4">Statut</th>
                                <th className="px-6 py-4">Volume (CA)</th>
                                <th className="px-6 py-4">Plan</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {allUsers.map(user => (
                                <tr key={user.id} className={user.isBanned ? "bg-red-50/30 opacity-70" : ""}>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 overflow-hidden">
                                                {user.image && <img src={user.image} className="w-full h-full object-cover" />}
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-slate-900">{user.name}</p>
                                                <p className="text-[10px] text-slate-500">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            {user.role === "ADMIN" && <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded text-[8px] font-black uppercase">ADMIN</span>}
                                            {user.isVerified ? <span className="bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded text-[8px] font-black uppercase">Vérifié</span> : <span className="bg-slate-100 text-slate-400 px-2 py-0.5 rounded text-[8px] font-black uppercase">Non vérifié</span>}
                                            {user.isBanned && <span className="bg-black text-white px-2 py-0.5 rounded text-[8px] font-black uppercase">BANNI</span>}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-xs font-black text-slate-700">{(user as any).totalCA.toLocaleString()} F</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`text-[10px] font-bold ${user.plan === 'PRO' ? 'text-amber-600' : 'text-slate-400'}`}>
                                            {user.plan}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <AdminUserActions userId={user.id} isBanned={!!user.isBanned} role={user.role || "USER"} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        )}

        {activeTab === "litiges" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in">
                <div className="lg:col-span-1 space-y-4">
                    <h2 className="font-bold text-slate-800 px-2">Litiges en cours ({disputedEscrows.length})</h2>
                    <div className="space-y-3">
                        {disputedEscrows.map(escrow => (
                            <Link 
                                key={escrow.id}
                                href={`?tab=litiges&dispute=${escrow.id}`}
                                className={`block p-4 rounded-3xl border transition-all ${
                                    searchParams.dispute === escrow.id 
                                        ? "bg-white border-red-200 shadow-md ring-2 ring-red-50" 
                                        : "bg-white border-slate-100 hover:border-red-100"
                                }`}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <p className="text-xs font-black text-slate-900 truncate max-w-[150px]">{escrow.titre}</p>
                                    <span className="text-[10px] font-bold text-red-500">{Number(escrow.montant).toLocaleString()} F</span>
                                </div>
                                <p className="text-[10px] text-slate-500 font-medium italic">Par: {escrow.buyerEmail}</p>
                            </Link>
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-2">
                    {selectedDispute ? (
                        <div className="space-y-6 animate-in slide-in-from-right-4">
                            <div className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-sm flex items-center justify-between">
                                <div>
                                    <h3 className="font-black text-slate-900">{selectedDispute.titre}</h3>
                                    <p className="text-xs text-slate-500 font-medium">Vendeur: {selectedDispute.vendeur?.name}</p>
                                </div>
                                <div className="flex gap-2">
                                    <ResolveDisputeButton escrowId={selectedDispute.id} resolution="RELEASE" />
                                    <ResolveDisputeButton escrowId={selectedDispute.id} resolution="REFUND" />
                                </div>
                            </div>
                            
                            <DisputeChat 
                                escrowId={selectedDispute.id} 
                                initialMessages={disputeMsgs.reverse()} 
                                currentRole="ADMIN" 
                                currentUserEmail={session.user.email} 
                            />
                        </div>
                    ) : (
                        <div className="h-[500px] bg-white rounded-[2.5rem] border border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-8 space-y-4">
                            <div className="p-4 bg-slate-50 rounded-full text-slate-300">
                                <MessageSquare size={48} />
                            </div>
                            <div>
                                <p className="font-bold text-slate-400">Sélectionnez un litige</p>
                                <p className="text-xs text-slate-300">Pour lire les échanges et trancher</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        )}

        {activeTab === "kyc" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in">
                {pendingKYC.length === 0 ? (
                    <div className="col-span-full bg-white rounded-[2.5rem] p-12 text-center border border-dashed border-slate-200">
                        <p className="text-slate-400 font-medium">Aucun dossier KYC en attente.</p>
                    </div>
                ) : (
                    pendingKYC.map(user => (
                        <div key={user.id} className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-sm space-y-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-black">
                                    {user.name?.charAt(0)}
                                </div>
                                <div>
                                    <p className="text-sm font-black text-slate-900">{user.name}</p>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase">{user.idCardNumber}</p>
                                </div>
                            </div>

                            <div className="bg-slate-50 rounded-2xl p-4 space-y-2">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Justificatif</p>
                                <a 
                                    href={user.kycDocumentUrl || "#"} 
                                    target="_blank" 
                                    className="flex items-center gap-2 text-indigo-600 font-bold text-xs hover:underline"
                                >
                                    <FileText size={14} />
                                    Voir le document <ExternalLink size={10} />
                                </a>
                            </div>

                            <div className="flex gap-2">
                                <VerifyKYCButton userId={user.id} approve={true} />
                                <VerifyKYCButton userId={user.id} approve={false} />
                            </div>
                        </div>
                    ))
                )}
            </div>
        )}
      </div>
    </PageTransition>
  );
}

function TabLink({ id, label, active, icon }: { id: string, label: string, active: boolean, icon: React.ReactNode }) {
    return (
        <Link 
            href={`?tab=${id}`}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
                active 
                    ? "bg-slate-900 text-white shadow-xl shadow-slate-200 scale-105" 
                    : "bg-white text-slate-500 border border-slate-100 hover:bg-slate-50"
            }`}
        >
            {icon}
            {label}
        </Link>
    );
}
