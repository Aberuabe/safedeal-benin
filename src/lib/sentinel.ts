export const PROHIBITED_KEYWORDS = [
    "multiplication", "portefeuille magique", "doubler argent", "investissement rapide",
    "gain facile", "don de la fondation", "savon de chance", "rituel",
    "arme", "munitions", "drogue", "stupéfiant", "médicament", "ordonnance",
    "hack", "piratage", "compte piraté", "carding", "Western Union"
];

/**
 * Analyse le contenu pour détecter des violations des politiques de sécurité.
 * Utilise des expressions régulières pour détecter les mots-clés même avec des séparateurs.
 */
export function analyzeContent(text: string): { safe: boolean, reason?: string } {
    const normalizedText = text.toLowerCase().replace(/[^a-z0-9]/g, '');
    
    for (const word of PROHIBITED_KEYWORDS) {
        const normalizedWord = word.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (normalizedText.includes(normalizedWord)) {
            return { 
                safe: false, 
                reason: `Contenu suspect détecté (Politique de lutte contre la cybercriminalité - Code du Numérique Bénin).` 
            };
        }
    }
    return { safe: true };
}
