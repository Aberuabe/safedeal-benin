# Roadmap : Safe-Deal Bénin (3-4 Semaines)

## 🏗 Phase 1 : Fondations & Base de Données (Semaine 1)
- [x] Initialisation du projet Next.js avec TypeScript.
- [x] Création du schéma de base de données (Drizzle) : `Users`, `Transactions`, `Escrows`, `Reviews`.
- [x] Mise en place de l'authentification (Better-Auth).
- [x] Page de profil vendeur/acheteur.

## 💳 Phase 2 : Logique de Paiement MoMo (Semaine 2)
- [x] Intégration de l'API FedaPay (Mode Test).
- [x] Création du flux "Générer un lien de paiement sécurisé".
- [x] Logique d'Escrow : Bloquer les fonds sur le compte Safe-Deal.
- [x] Webhooks FedaPay pour confirmer la réception du paiement.
- [x] **Système d'Abonnement PRO** (Commission réduite à 1%).

## 📱 Phase 3 : Validation & Suivi (Semaine 3)
- [x] Système de validation : "J'ai reçu mon colis" (Bouton acheteur).
- [x] Logique de reversement (simulation) au vendeur après commission.
- [x] Notifications WhatsApp semi-automatiques (Partage de liens, confirmation).
- [x] Dashboard complet avec badges PRO et suivi en temps réel.

## 🚀 Phase 4 : Lancement & Confiance (Semaine 4)
- [x] Système de litige (Dashboard admin & actions de résolution).
- [x] KYC : Formulaire de vérification d'identité (Simulation d'upload & validation admin).
- [x] Marketing : Pack de visuels WhatsApp pour les vendeurs (Section Dashboard).
- [ ] Lancement en mode réel (FedaPay Live).

---
**Status :** Phase 4 en cours.
