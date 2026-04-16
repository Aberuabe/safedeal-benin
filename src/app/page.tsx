"use client";

import Link from "next/link";
import { ShieldCheck, Zap, Lock, CreditCard, LayoutDashboard, UserPlus, ArrowRight, CheckCircle2, MessageCircle, Truck, Info } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import LogoutButton from "@/components/LogoutButton";
import { motion } from "framer-motion";

export default function Home() {
  const { data: session } = authClient.useSession();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  return (
    <div className="flex flex-col min-h-screen font-sans overflow-x-hidden">
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 py-4 px-6">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2 font-black text-2xl tracking-tighter text-emerald-600">
            <ShieldCheck size={32} strokeWidth={2.5} />
            Safe-Deal
          </Link>
          
          <div className="flex items-center gap-4 md:gap-8">
            {session ? (
              <>
                <Link href="/dashboard" className="hidden md:flex items-center gap-2 text-slate-600 hover:text-emerald-600 transition-colors font-bold text-sm">
                  <LayoutDashboard size={18} />
                  Mon Dashboard
                </Link>
                <div className="flex items-center gap-2">
                    <Link href="/dashboard" className="md:hidden p-2 text-emerald-600 bg-emerald-50 rounded-lg">
                        <LayoutDashboard size={20} />
                    </Link>
                    <LogoutButton />
                </div>
              </>
            ) : (
              <Link href="/auth" className="flex items-center gap-2 bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 active:scale-95">
                Se connecter
                <ArrowRight size={16} />
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-4 bg-white text-slate-900 text-center">
        {/* Drapeau Bénin subtil en fond */}
        <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500 opacity-20" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-emerald-50/50 rounded-full blur-3xl -z-10 opacity-50" />
        
        <motion.div 
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="max-w-4xl mx-auto space-y-8 relative"
        >
          <motion.h1 
            variants={{
                hidden: { opacity: 0, y: 30 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } }
            }}
            className="text-5xl md:text-8xl font-black tracking-tight leading-[0.95] text-slate-900"
          >
            Vendez sur <span className="text-emerald-600">vos réseaux</span> <br/> 
            <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 1 }}
                className="italic text-slate-400"
            >
                en toute sécurité.
            </motion.span>
          </motion.h1>
          <motion.p variants={itemVariants} className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed font-medium">
            Le tiers de confiance béninois qui sécurise vos transactions MoMo sur WhatsApp, Facebook et partout ailleurs.
          </motion.p>
          <motion.div variants={itemVariants} className="pt-6 flex flex-col sm:flex-row justify-center gap-4">
            <Link 
              href={session ? "/dashboard" : "/auth"} 
              className="bg-emerald-600 text-white hover:bg-emerald-700 px-10 py-5 rounded-2xl font-black text-xl transition-all shadow-2xl shadow-emerald-200 active:scale-95 flex items-center justify-center gap-3"
            >
              {session ? "Accéder à mon Dashboard" : "Sécuriser une vente"}
              <ShieldCheck size={24} />
            </Link>
            {!session && (
              <a 
                href="#how-it-works" 
                className="bg-white text-emerald-700 border-2 border-emerald-600 hover:bg-emerald-50 px-10 py-5 rounded-2xl font-black text-xl transition-all flex items-center justify-center gap-2"
              >
                Comment ça marche ?
              </a>
            )}
          </motion.div>

          <motion.div variants={itemVariants} className="pt-12 flex flex-wrap justify-center items-center gap-8 opacity-60">
             <div className="flex items-center gap-2"><div className="w-3 h-3 bg-emerald-500 rounded-full" /> <span className="text-sm font-black uppercase tracking-tighter">MTN MoMo</span></div>
             <div className="flex items-center gap-2"><div className="w-3 h-3 bg-amber-400 rounded-full" /> <span className="text-sm font-black uppercase tracking-tighter">Moov Money</span></div>
             <div className="flex items-center gap-2"><div className="w-3 h-3 bg-red-500 rounded-full" /> <span className="text-sm font-black uppercase tracking-tighter">Celtiis Pay</span></div>
          </motion.div>
        </motion.div>
      </header>

      {/* Section : Comment ça marche - Couleurs Drapeau */}
      <section id="how-it-works" className="py-24 px-4 bg-slate-50 border-y border-slate-100 scroll-mt-24">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 underline decoration-amber-400 decoration-4 underline-offset-8">Comment ça marche ?</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            <StepCard 
              number="1"
              icon={<motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }}><MessageCircle size={28} /></motion.div>}
              title="Créez votre lien"
              description="Générez un lien en 30 secondes. C'est gratuit pour le vendeur."
              delay={0.1}
              color="bg-emerald-500"
            />
            <StepCard 
              number="2"
              icon={<motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 2.5 }}><Lock size={28} /></motion.div>}
              title="Argent Bloqué"
              description="L'acheteur paye le prix exact. L'argent est sécurisé par Safe-Deal Bénin."
              delay={0.2}
              color="bg-amber-400"
            />
            <StepCard 
              number="3"
              icon={<motion.div animate={{ x: [-2, 2, -2] }} transition={{ repeat: Infinity, duration: 1.5 }}><Truck size={28} /></motion.div>}
              title="Livraison Validée"
              description="Colis reçu ? L'argent est libéré vers votre numéro MoMo."
              delay={0.3}
              color="bg-red-500"
            />
          </div>

          {/* Section Tarification Vendeur */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-20 max-w-2xl mx-auto bg-emerald-50 rounded-[2rem] p-8 border border-emerald-100 space-y-6"
          >
            <div className="text-center space-y-2">
                <h3 className="text-xl font-black text-emerald-900">Transparence sur les frais</h3>
                <p className="text-sm text-emerald-700 font-medium">Pourquoi des frais ? Pour garantir votre sécurité à 100%.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-emerald-50">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Pour l'Acheteur</p>
                    <p className="text-2xl font-black text-emerald-600">0 FCFA</p>
                    <p className="text-xs text-slate-500 mt-1 font-medium">L'acheteur paye le prix que vous fixez. Zéro surprise.</p>
                </div>
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-emerald-50">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Pour le Vendeur</p>
                    <p className="text-2xl font-black text-slate-900">3% + Frais MoMo</p>
                    <p className="text-xs text-slate-500 mt-1 font-medium">Déduits uniquement lors du virement final sur votre compte.</p>
                </div>
            </div>

            <div className="bg-emerald-600/5 p-4 rounded-xl flex gap-3 items-start">
                <Info size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                <p className="text-[11px] text-emerald-800 leading-relaxed font-medium">
                    <b>Note aux vendeurs :</b> Nous vous conseillons d'inclure environ 7% de marge dans votre prix de vente pour couvrir la sécurité. Vos clients seront ravis de payer le prix net affiché !
                </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-20 px-4 relative overflow-hidden">
        {/* Bandeau drapeau en bas */}
        <div className="absolute bottom-0 left-0 right-0 h-1 flex">
            <div className="w-1/3 h-full bg-emerald-500" />
            <div className="w-1/3 h-full bg-amber-400" />
            <div className="w-1/3 h-full bg-red-500" />
        </div>

        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between gap-12 border-b border-slate-800 pb-12">
            <div className="space-y-4 max-w-sm">
                <div className="flex items-center gap-2 font-black text-2xl tracking-tighter">
                    <ShieldCheck size={32} className="text-emerald-500" />
                    Safe-Deal
                </div>
                <p className="text-slate-400 text-sm leading-relaxed font-medium">
                    Sécurisez vos transactions commerciales au Bénin. Plus aucune peur lors de vos achats et ventes sur les réseaux sociaux.
                </p>
            </div>
            <div className="grid grid-cols-2 gap-12 md:gap-24">
                <div className="space-y-4">
                    <h4 className="font-bold text-xs uppercase tracking-widest text-slate-500">Légal</h4>
                    <ul className="space-y-2 text-sm font-bold text-slate-300">
                        <li><Link href="/cgu#terms" className="hover:text-emerald-400 transition-colors">Conditions Générales</Link></li>
                        <li><Link href="/cgu#privacy" className="hover:text-emerald-400 transition-colors">Protection des Données</Link></li>
                    </ul>
                </div>
                <div className="space-y-4">
                    <h4 className="font-bold text-xs uppercase tracking-widest text-slate-500">Support</h4>
                    <ul className="space-y-2 text-sm font-bold text-slate-300">
                        <li><a href="https://wa.me/2290167750083" target="_blank" className="hover:text-emerald-400 transition-colors">Aide WhatsApp</a></li>
                        <li><a href="mailto:aberuabe839@gmail.com" className="hover:text-emerald-400 transition-colors">Contact Email</a></li>
                    </ul>
                </div>
            </div>
          </div>
          <div className="pt-12 text-center text-slate-500 text-xs font-bold uppercase tracking-widest">
            <p>© 2026 Safe-Deal Bénin. Le Tiers de Confiance National. 🇧🇯</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function StepCard({ number, icon, title, description, delay, color }: { number: string, icon: React.ReactNode, title: string, description: string, delay: number, color: string }) {
  return (
    <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay, duration: 0.5 }}
        className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-slate-200/50 space-y-6 relative z-10 border border-slate-100 flex flex-col items-center text-center"
    >
      <div className={`w-16 h-16 ${color} rounded-2xl flex items-center justify-center shadow-lg`}>
        {icon}
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-black text-slate-900">{title}</h3>
        <p className="text-slate-500 text-sm leading-relaxed font-medium">
          {description}
        </p>
      </div>
      <div className="absolute top-6 left-6 text-slate-100 font-black text-6xl -z-10">{number}</div>
    </motion.div>
  );
}

function FeatureItem({ title, description }: { title: string, description: string }) {
    return (
        <div className="flex gap-4 items-start group text-left">
            <div className="mt-1 shrink-0 w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                <CheckCircle2 size={14} strokeWidth={3} />
            </div>
            <div>
                <h4 className="font-black text-slate-900 group-hover:text-emerald-600 transition-colors">{title}</h4>
                <p className="text-slate-500 text-sm font-medium">{description}</p>
            </div>
        </div>
    );
}
