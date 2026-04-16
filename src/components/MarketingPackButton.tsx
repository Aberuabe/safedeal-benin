"use client";

import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";

export default function MarketingPackButton() {
  return (
    <button 
      onClick={() => toast.info("Le pack marketing est en cours de préparation. Il sera disponible dès le lancement officiel ! 🇧🇯")}
      className="bg-white text-indigo-600 px-8 py-3 rounded-xl font-black text-sm hover:bg-indigo-50 transition-all whitespace-nowrap shadow-lg shadow-black/10"
    >
      Accéder au Pack
    </button>
  );
}
