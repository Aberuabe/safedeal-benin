"use client";

import { authClient } from "@/lib/auth-client";
import { useState } from "react";
import { ShieldCheck, Mail, Lock, User, Loader2, ArrowRight, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const router = useRouter();

  const handleAuth = async () => {
    if (!email || !password || (!isLogin && !name)) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        await authClient.signIn.email({
          email,
          password,
          callbackURL: "/dashboard",
        }, {
            onSuccess: () => {
                toast.success("Connexion réussie !");
                router.push("/dashboard");
            },
            onError: (ctx) => {
                toast.error(ctx.error.message || "Erreur de connexion");
            }
        });
      } else {
        await authClient.signUp.email({
          email,
          password,
          name,
          callbackURL: "/dashboard",
        }, {
            onSuccess: () => {
                toast.success("Compte créé avec succès !");
                router.push("/dashboard");
            },
            onError: (ctx) => {
                toast.error(ctx.error.message || "Erreur lors de l'inscription");
            }
        });
      }
    } catch (err) {
      toast.error("Une erreur inattendue est survenue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans">
      
      {/* Logo & Retour */}
      <div className="mb-8 text-center">
        <Link href="/" className="inline-flex items-center gap-2 text-2xl font-black text-emerald-600 tracking-tighter">
          <ShieldCheck size={32} strokeWidth={2.5} />
          Safe-Deal
        </Link>
      </div>

      <div className="max-w-md w-full">
        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/60 overflow-hidden border border-slate-100">
          
          {/* Header Progressif */}
          <div className="bg-emerald-600 p-8 text-white text-center relative overflow-hidden">
            <div className="relative z-10">
                <h1 className="text-2xl font-black mb-2">
                {isLogin ? "Bon retour !" : "Créer un compte"}
                </h1>
                <p className="text-emerald-100 text-sm font-medium">
                {isLogin 
                    ? "Connectez-vous pour gérer vos ventes sécurisées." 
                    : "Rejoignez la communauté de confiance au Bénin."}
                </p>
            </div>
            {/* Déco fond */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
          </div>

          <div className="p-8 space-y-5">
            {!isLogin && (
              <div className="space-y-1">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Nom complet</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    type="text"
                    placeholder="Ex: Jean Dupont"
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white rounded-2xl outline-none transition-all font-medium text-slate-900"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Email professionnel</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="email"
                  placeholder="votre@email.com"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white rounded-2xl outline-none transition-all font-medium text-slate-900"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 py-4 bg-slate-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white rounded-2xl outline-none transition-all font-medium text-slate-900"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-600 transition-colors"
                >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              onClick={handleAuth}
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 shadow-lg shadow-emerald-100 transition-all active:scale-[0.98] mt-4"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={22} />
              ) : (
                <>
                  {isLogin ? "Se connecter" : "Créer mon compte"}
                  <ArrowRight size={20} />
                </>
              )}
            </button>

            <div className="relative py-4">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-slate-400 font-bold tracking-tighter">Sécurité garantie</span></div>
            </div>

            <div className="text-center">
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm font-bold text-slate-500 hover:text-emerald-600 transition-colors"
              >
                {isLogin ? (
                  <>Pas encore de compte ? <span className="text-emerald-600">S'inscrire</span></>
                ) : (
                  <>Déjà un compte ? <span className="text-emerald-600">Se connecter</span></>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Badges de confiance sous le formulaire */}
        <div className="mt-8 flex justify-center gap-6 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-500">
                <CheckCircle2 size={14} className="text-green-600" />
                Données Cryptées
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-500">
                <CheckCircle2 size={14} className="text-green-600" />
                Conforme APDP
            </div>
        </div>
      </div>
    </div>
  );
}
