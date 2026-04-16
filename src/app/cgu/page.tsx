import React from 'react';

export default function CGUPage() {
  return (
    <div className="max-w-4xl mx-auto p-8 space-y-8 py-12">
      <header className="text-center space-y-4">
        <h1 className="text-4xl font-extrabold tracking-tight text-primary">Conditions Générales d'Utilisation</h1>
        <p className="text-muted-foreground italic">En vigueur au 10 Avril 2026 - Conforme à la Loi n° 2017-20 (Bénin)</p>
      </header>

      <div className="prose prose-slate max-w-none dark:prose-invert">
        <section className="bg-muted/30 p-6 rounded-lg border border-border">
          <h2 className="text-xl font-bold uppercase mt-0">1. Cadre Juridique et Objet</h2>
          <p>
            Le service <strong>Safe-Deal Bénin</strong> est un service de tiers de confiance numérique régi par la 
            <strong> Loi n° 2017-20 du 20 avril 2018 portant Code du numérique en République du Bénin</strong>. 
            Il a pour objet de sécuriser les transactions commerciales de proximité en agissant comme séquestre (escrow).
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold uppercase border-b pb-2">2. Transparence des Tarifs (Art. 552)</h2>
          <p>Conformément aux dispositions sur la protection du consommateur numérique, Safe-Deal applique les tarifs suivants :</p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-md">
              <h3 className="font-bold text-primary mt-0">Plan Standard (Gratuit)</h3>
              <p className="text-sm">Commission de <strong>3%</strong> par transaction. Idéal pour les vendeurs occasionnels.</p>
            </div>
            <div className="p-4 border rounded-md bg-primary/5">
              <h3 className="font-bold text-primary mt-0">Plan PRO (Abonnement)</h3>
              <p className="text-sm"><strong>2.000 FCFA / mois</strong>. Commission réduite à <strong>1%</strong> par transaction.</p>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold uppercase border-b pb-2">3. Obligations de Sécurité (Art. 385)</h2>
          <p>
            Safe-Deal s'engage à mettre en œuvre toutes les mesures techniques pour assurer l'intégrité et la confidentialité des transactions. 
            Les fonds sont bloqués sur un compte sécurisé FedaPay jusqu'à la confirmation de livraison par l'acheteur ou résolution d'un litige.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold uppercase border-b pb-2">4. Protection des Données (APDP)</h2>
          <p>
            Les données personnelles (Nom, Téléphone, Numéro MoMo, CIP) sont collectées aux seules fins de sécurisation des paiements et de lutte contre la cybercriminalité. 
            L'utilisateur dispose d'un droit d'accès et de rectification auprès de notre service support.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold uppercase border-b pb-2">5. Procédure de Litige</h2>
          <p>
            En cas de non-conformité du produit, l'acheteur doit signaler le litige dans les 24h suivant la réception. 
            Safe-Deal agit comme arbitre neutre et peut demander des preuves (photos, vidéos du déballage) pour statuer.
          </p>
        </section>
      </div>

      <footer className="text-center pt-8 border-t">
        <p className="text-sm text-muted-foreground">Safe-Deal Bénin - Sécuriser le commerce, bâtir la confiance.</p>
      </footer>
    </div>
  );
}
