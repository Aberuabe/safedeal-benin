"use client";

import { Check, Copy, Share2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { getWhatsAppShareLink } from "@/lib/utils";

export default function ShareZone({ url, titre, montant }: { url: string; titre: string; montant: number }) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("Lien copié dans le presse-papier !");
    setTimeout(() => setCopied(false), 2000);
  };

  const shareWhatsApp = () => {
    const shareLink = getWhatsAppShareLink(url, titre, montant);
    window.open(shareLink, "_blank");
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <input 
          readOnly 
          value={url} 
          className="w-full p-4 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl text-sm font-mono text-slate-600 outline-none"
        />
        <button 
          onClick={copyToClipboard}
          className="absolute right-2 top-2 bottom-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 px-3 rounded-xl transition-all flex items-center gap-2 text-xs font-bold shadow-sm"
        >
          {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
          {copied ? "Copié !" : "Copier"}
        </button>
      </div>

      <button 
        onClick={shareWhatsApp}
        className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 shadow-lg shadow-green-100 transition-all active:scale-95"
      >
        <Share2 size={20} />
        Partager sur WhatsApp
      </button>
    </div>
  );
}
