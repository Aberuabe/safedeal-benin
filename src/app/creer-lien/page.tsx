import React from 'react';
import { ShieldCheck, ArrowLeft, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import CreateEscrowForm from '@/components/CreateEscrowForm';

export default async function CreerLienPage() {
  const session = await auth.api.getSession({
    headers: headers(),
  }).catch(() => null);

  if (!session) {
    redirect("/auth");
  }

  const dbUser = await db.query.users.findFirst({
    where: eq(users.id, session.user.id)
  });

  const isPro = dbUser?.plan === "PRO" && dbUser?.planStatus === "ACTIVE";

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <div className="max-w-md mx-auto mb-6">
        <Link 
          href="/dashboard" 
          className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-bold transition-colors group"
        >
          <div className="p-2 bg-white rounded-xl shadow-sm border border-slate-100 group-hover:bg-indigo-50 transition-colors">
            <ArrowLeft size={20} />
          </div>
          Retour au Dashboard
        </Link>
      </div>

      <div className="max-w-md mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
        
        {/* Header - Confiance */}
        <div className="bg-emerald-600 p-6 text-white text-center">
          <div className="flex justify-center mb-2">
            <ShieldCheck size={48} className="text-emerald-200" />
          </div>
          <h1 className="text-2xl font-bold">Safe-Deal Bénin</h1>
          <p className="text-emerald-100 text-sm mt-1">Créez votre lien de paiement sécurisé</p>
        </div>

        <div className="p-6 space-y-6">
          <CreateEscrowForm isPro={isPro} initialPhone={dbUser?.momoNumber || ""} />

          {/* Footer Formulaire */}
          <div className="pt-4 border-t border-slate-100 text-center">
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-4">Paiements acceptés via</p>
            <div className="flex justify-center gap-4 grayscale opacity-60">
              <span className="text-xs font-bold text-yellow-600">MTN MoMo</span>
              <span className="text-xs font-bold text-blue-600">Moov Money</span>
              <span className="text-xs font-bold text-red-600">Celtiis Pay</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 text-center text-slate-400 text-sm flex items-center justify-center gap-2">
        <MessageCircle size={16} />
        Besoin d'aide ? <a href="https://wa.me/2290167750083" target="_blank" className="text-indigo-600 font-bold hover:underline">Contactez-nous sur WhatsApp</a>
      </div>
    </div>
  );
}
