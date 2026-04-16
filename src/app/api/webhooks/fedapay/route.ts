import { db } from "@/db";
import { escrows } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { Webhook } from "fedapay";
import { sendEmail } from "@/lib/notifications";
import { templates } from "@/lib/email-templates";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-fedapay-signature");
    const webhookSecret = process.env.FEDAPAY_WEBHOOK_SECRET;

    if (!signature || !webhookSecret) {
      console.warn("[FedaPay Webhook] Signature ou secret manquant. Vérification ignorée.");
      // Note: En PROD, il faudrait retourner une erreur 401 ici.
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let event;
    try {
      // Vérification de la signature (Anti-Hack)
      event = Webhook.constructEvent(rawBody, signature, webhookSecret);
    } catch (err: any) {
      console.error(`[FedaPay Webhook] Erreur de signature: ${err.message}`);
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const eventName = event.name;
    const transactionData = event.entity;

    console.log(`[FedaPay Webhook] Événement vérifié reçu: ${eventName}`);

    // Confirmation du paiement
    if (eventName === "transaction.approved") {
      const fedaPayId = transactionData.id.toString();
      const metadata = transactionData.metadata;

      // --- CAS 1 : ABONNEMENT PRO ---
      if (metadata && metadata.type === "subscription") {
        const userId = metadata.userId;
        const plan = metadata.plan;

        if (userId && plan === "PRO") {
          const expiresAt = new Date();
          expiresAt.setDate(expiresAt.getDate() + 30);

          await db.update(users)
            .set({ 
              plan: "PRO", 
              planStatus: "ACTIVE", 
              planExpiresAt: expiresAt,
              updatedAt: new Date()
            })
            .where(eq(users.id, userId));
          
          console.log(`[Safe-Deal] Abonnement PRO activé pour l'utilisateur ${userId}`);
          
          // Optionnel: Envoyer un email de confirmation
          const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
          if (user?.email) {
            await sendEmail({
              to: user.email,
              subject: "Bienvenue chez Safe-Deal PRO ! 🚀",
              html: templates.subscriptionActivated()
            });
          }
        }
      } 
      // --- CAS 2 : PAIEMENT ESCROW (EXISTANT) ---
      else {
        const escrow = await db.query.escrows.findFirst({
          where: eq(escrows.fedaPayId, fedaPayId),
          with: { vendeur: true }
        });

        if (escrow && escrow.status === "PENDING") {
          await db.update(escrows)
            .set({ 
              status: "PAID_LOCKED",
              updatedAt: new Date()
            })
            .where(eq(escrows.id, escrow.id));
          
          console.log(`[Safe-Deal] Transaction ${escrow.id} passée en PAID_LOCKED`);

          // 1. Notification Email à l'ACHETEUR
          if (escrow.buyerEmail) {
              await sendEmail({
                  to: escrow.buyerEmail,
                  subject: "Paiement reçu - Votre argent est en sécurité",
                  html: templates.paymentReceivedBuyer(escrow.titre, escrow.montant, `${process.env.BETTER_AUTH_URL}/success-payment/${escrow.id}`)
              });
          }

          // 2. Notification Email au VENDEUR
          if (escrow.vendeur?.email) {
              await sendEmail({
                  to: escrow.vendeur.email,
                  subject: "L'acheteur a payé ! Expédiez le colis",
                  html: templates.paymentReceivedSeller(escrow.titre, escrow.montant)
              });
          }
        }
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error("[FedaPay Webhook Error]:", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 400 });
  }
}
