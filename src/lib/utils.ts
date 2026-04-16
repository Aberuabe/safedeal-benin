// Templates WhatsApp professionnels (wa.me) - Utilisables côté Client et Serveur
export function getWhatsAppShareLink(url: string, titre: string, montant: number) {
    const message = `🛡️ *Safe-Deal Bénin : Paiement Sécurisé*\n\n` +
      `Salut ! Je t'ai envoyé un lien pour régler ton achat de *${titre}* pour un montant de *${montant.toLocaleString()} FCFA*.\n\n` +
      `L'argent sera bloqué en toute sécurité par Safe-Deal et ne me sera versé que lorsque tu auras confirmé la réception du colis.\n\n` +
      `👉 Clique ici pour payer : ${url}\n\n` +
      `_C'est rapide, fiable et sans arnaque._`;
    
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  }
  
  export function getWhatsAppContactSellerLink(phone: string, titre: string) {
      const message = `Salut ! Je viens de payer pour l'article *${titre}* via Safe-Deal.\n\n` +
        `L'argent est désormais bloqué sous séquestre. Peux-tu me confirmer quand le colis sera expédié ? Merci !`;
      
      return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

export const BENIN_PHONE_REGEX = /^(?:\+229|229)?(01\d{8})$/;

export function normalizeBeninPhone(phone: string): string {
  const match = phone.match(BENIN_PHONE_REGEX);
  if (!match) return phone;
  return `+229${match[1]}`;
}

export function formatBeninPhone(phone: string): string {
    const p = phone.replace("+229", "");
    if (p.length === 10) {
        return `${p.slice(0, 2)} ${p.slice(2, 4)} ${p.slice(4, 6)} ${p.slice(6, 8)} ${p.slice(8, 10)}`;
    }
    return phone;
}
