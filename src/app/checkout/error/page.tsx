import Link from "next/link";
import { XCircle, ArrowLeft, RefreshCw, MessageCircle } from "lucide-react";
import PageTransition from "@/components/PageTransition";

export default function CheckoutErrorPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const reason = searchParams.reason as string;

  return (
    <PageTransition>
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl shadow-red-100 border border-red-50 overflow-hidden">
          <div className="p-8 text-center space-y-6">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto animate-bounce">
              <XCircle size={48} />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-black text-slate-900">Paiement Échoué</h1>
              <p className="text-sm text-slate-500 leading-relaxed">
                Désolé, nous n'avons pas pu valider votre transaction. Cela peut être dû à un solde insuffisant ou une annulation de votre part.
              </p>
              {reason && (
                <p className="inline-block px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-mono font-bold uppercase mt-2">
                  Code Erreur : {reason}
                </p>
              )}
            </div>

            <div className="space-y-3 pt-4">
              <button 
                onClick={() => window.history.back()}
                className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl hover:bg-black transition-all flex items-center justify-center gap-2 shadow-xl shadow-slate-200"
              >
                <RefreshCw size={20} />
                Réessayer le paiement
              </button>
              
              <Link 
                href="/"
                className="w-full bg-white border border-slate-200 text-slate-600 font-bold py-4 rounded-2xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
              >
                <ArrowLeft size={20} />
                Retour à l'accueil
              </Link>
            </div>

            <div className="pt-6 border-t border-slate-50">
                <p className="text-xs text-slate-400 mb-4 font-medium">Un problème avec FedaPay ?</p>
                <a 
                    href="https://wa.me/22901000000" // Remplacer par le numéro support réel
                    target="_blank"
                    className="inline-flex items-center gap-2 text-indigo-600 font-bold text-sm hover:underline"
                >
                    <MessageCircle size={18} />
                    Contacter l'assistance Safe-Deal
                </a>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
