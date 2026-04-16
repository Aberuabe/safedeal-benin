import { auth } from "@/lib/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ShieldAlert, MessageCircle, LogOut, Gavel } from "lucide-react";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import PageTransition from "@/components/PageTransition";

export default async function BannedPage() {
  const session = await auth.api.getSession({
    headers: headers(),
  }).catch(() => null);

  if (!session) redirect("/auth");

  const dbUser = await db.query.users.findFirst({
    where: eq(users.id, session.user.id)
  });

  if (!dbUser?.isBanned) redirect("/dashboard");

  return (
    <PageTransition>
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 text-white">
        <div className="max-w-md w-full space-y-8 text-center">
          <div className="relative">
            <div className="w-24 h-24 bg-red-500/20 rounded-[2.5rem] flex items-center justify-center mx-auto border border-red-500/30 animate-pulse">
              <ShieldAlert size={48} className="text-red-500" />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-red-600 p-2 rounded-full border-4 border-slate-900">
                <Gavel size={16} />
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-3xl font-black tracking-tighter">Compte Suspendu</h1>
            <div className="bg-white/5 border border-white/10 p-6 rounded-3xl space-y-4">
                <p className="text-sm text-slate-400 font-medium uppercase tracking-widest">Motif de la restriction</p>
                <p className="text-lg font-bold text-red-200 italic">
                    "{dbUser.banReason || "Violation des conditions générales d'utilisation de la plateforme."}"
                </p>
                <div className="pt-4 border-t border-white/5 text-[10px] text-slate-500 leading-relaxed">
                    Cette décision a été prise conformément au <b>Code du Numérique de la République du Bénin</b> et aux règles de sécurité de Safe-Deal.
                </div>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-sm text-slate-400">
                Vous pensez qu'il s'agit d'une erreur ? Vous avez le droit de contester cette décision en fournissant des justificatifs.
            </p>
            <a 
                href={`https://wa.me/2290167750083?text=${encodeURIComponent(`Bonjour Support Safe-Deal, mon compte (${dbUser.email}) a été suspendu pour le motif suivant : ${dbUser.banReason}. Je souhaite contester cette décision.`)}`}
                target="_blank"
                className="w-full bg-white text-slate-900 font-black py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-slate-100 transition-all shadow-xl shadow-white/5"
            >
                <MessageCircle size={20} />
                Contester la décision
            </a>
            
            <div className="pt-4">
                <LogoutButton />
            </div>
          </div>

          <p className="text-[10px] text-slate-600 font-medium uppercase tracking-widest pt-8">
            Safe-Deal Bénin • Sécurité & Intégrité
          </p>
        </div>
      </div>
    </PageTransition>
  );
}
