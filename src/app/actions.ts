"use server";

import { db } from "@/db";
import { escrows, users, sessions, accounts, verifications, disputes, disputeMessages, reviews } from "@/db/schema";
import { eq, and, isNull, or, not, sum } from "drizzle-orm";
import { redirect } from "next/navigation";
import { FedaPay, Transaction } from "fedapay";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { sendEmail } from "@/lib/notifications";
import { templates } from "@/lib/email-templates";
import { analyzeContent } from "@/lib/sentinel";
import { normalizeBeninPhone, BENIN_PHONE_REGEX } from "@/lib/utils";

import { z } from "zod";
import fs from "fs/promises";
import path from "path";

FedaPay.setApiKey(process.env.FEDAPAY_SECRET_KEY!);
FedaPay.setEnvironment("sandbox");

/**
 * UTILITAIRE : Vérifie l'authentification et les restrictions (Ban)
 */
async function ensureAuthenticated(roleRequired: "USER" | "ADMIN" = "USER") {
    const session = await auth.api.getSession({
        headers: headers(),
    }).catch(() => null);

    if (!session) throw new Error("Vous devez être connecté.");

    const user = await db.query.users.findFirst({
        where: eq(users.id, session.user.id)
    });

    if (!user) throw new Error("Utilisateur non trouvé.");
    if (user.isBanned) redirect("/banned");
    
    if (roleRequired === "ADMIN" && user.role !== "ADMIN") {
        throw new Error("Droits administrateur requis.");
    }

    return { session, user };
}

// --- ACTIONS PUBLIQUES / UTILISATEURS ---

const escrowSchema = z.object({
  titre: z.string().min(3, "Désignation trop courte").max(100),
  montant: z.preprocess((val) => parseFloat(val as string), z.number().min(100, "Le montant minimum est de 100 FCFA")),
  telephone: z.string().regex(BENIN_PHONE_REGEX, "Format de téléphone Bénin invalide (ex: 01XXXXXXXX)"),
});

export async function createEscrowAction(formData: FormData) {
  const { session, user } = await ensureAuthenticated();

  const validatedFields = escrowSchema.safeParse({
    titre: formData.get("titre"),
    montant: formData.get("montant"),
    telephone: formData.get("telephone"),
  });

  if (!validatedFields.success) {
    throw new Error(validatedFields.error.errors[0].message);
  }

  const { titre, montant, telephone } = validatedFields.data;

  // ANALYSE SENTINEL
  const analysis = analyzeContent(titre);
  if (!analysis.safe) {
      await db.update(users).set({ 
          isBanned: true, 
          banReason: analysis.reason, 
          bannedAt: new Date() 
      }).where(eq(users.id, user.id));
      
      sendEmail({
          to: user.email,
          subject: "Suspension de votre compte Safe-Deal ⚠️",
          html: templates.accountSuspended(analysis.reason!)
      });
      redirect("/banned");
  }

  const normalizedPhone = normalizeBeninPhone(telephone);
  const commissionRate = user.plan === "PRO" ? 0.01 : 0.03;
  const commission = montant * commissionRate;

  let newId: string = "";
  try {
    if (!user.momoNumber) {
        await db.update(users).set({ momoNumber: normalizedPhone, phone: normalizedPhone }).where(eq(users.id, user.id));
    }

    const [newEscrow] = await db.insert(escrows).values({
      vendeurId: user.id,
      titre,
      montant,
      commission,
      commissionRate,
      status: "PENDING",
      momoVendeurAtCreation: normalizedPhone,
    }).returning();

    newId = newEscrow.id;

    sendEmail({
      to: user.email,
      subject: "Votre lien Safe-Deal est prêt !",
      html: templates.escrowCreated(titre, montant, `${process.env.BETTER_AUTH_URL}/success/${newId}`)
    });
  } catch (error) {
    console.error("Erreur DB:", error);
    throw error;
  }

  revalidatePath("/dashboard");
  redirect(`/success/${newId}`);
}

export async function initiatePaymentAction(escrowId: string, email: string, phone: string) {
  const escrow = await db.query.escrows.findFirst({
    where: eq(escrows.id, escrowId),
  });

  if (!escrow) throw new Error("Transaction non trouvée");
  if (escrow.buyerEmail && escrow.buyerEmail !== email) {
    throw new Error("Ce lien est déjà utilisé par un autre acheteur.");
  }

  const normalizedPhone = normalizeBeninPhone(phone);

  if (!escrow.buyerEmail) {
    await db.update(escrows)
        .set({ buyerEmail: email, buyerPhone: normalizedPhone, usedAt: new Date() })
        .where(eq(escrows.id, escrowId));
  }

  if (process.env.NEXT_PUBLIC_MOCK_PAYMENT === "true") {
    await db.update(escrows)
      .set({ status: "PAID_LOCKED", updatedAt: new Date(), buyerEmail: email, buyerPhone: normalizedPhone })
      .where(eq(escrows.id, escrowId));
    
    // Notifications simulées
    revalidatePath("/dashboard");
    redirect(`/success-payment/${escrowId}`);
  }

  try {
    const transaction = await Transaction.create({
      description: `Safe-Deal: ${escrow.titre}`,
      amount: Math.round(escrow.montant),
      currency: { iso: "XOF" },
      customer: { email },
      include_fees: true,
      callback_url: `${process.env.BETTER_AUTH_URL}/success-payment/${escrow.id}`,
    });

    const token = await transaction.generateToken();
    await db.update(escrows).set({ fedaPayId: transaction.id.toString() }).where(eq(escrows.id, escrowId));
    redirect(token.url);
  } catch (err: any) {
    if (err.digest?.startsWith("NEXT_REDIRECT")) throw err;
    throw new Error("Erreur FedaPay");
  }
}

export async function releaseFundsAction(escrowId: string) {
  const { session } = await ensureAuthenticated();

  const escrow = await db.query.escrows.findFirst({
    where: eq(escrows.id, escrowId),
    with: { vendeur: true }
  });

  if (!escrow || escrow.status !== "PAID_LOCKED") throw new Error("Action impossible");
  if (session.user.id === escrow.vendeurId) throw new Error("Le vendeur ne peut pas libérer les fonds.");

  await db.update(escrows)
    .set({ status: "RELEASED", updatedAt: new Date() })
    .where(eq(escrows.id, escrowId));

  if (escrow.vendeur?.email) {
    sendEmail({
      to: escrow.vendeur.email,
      subject: "Bonne nouvelle ! Fonds libérés",
      html: templates.fundsReleased(escrow.titre, escrow.montant - escrow.commission)
    });
  }

  revalidatePath("/dashboard");
  return { success: true };
}

// --- ACTIONS PROFIL ---

export async function updateMomoNumberAction(newNumber: string) {
    const { user } = await ensureAuthenticated();

    if (!BENIN_PHONE_REGEX.test(newNumber)) throw new Error("Format invalide.");
    const normalizedPhone = normalizeBeninPhone(newNumber);

    const activeEscrows = await db.query.escrows.findFirst({
        where: and(
            eq(escrows.vendeurId, user.id),
            or(eq(escrows.status, "PENDING"), eq(escrows.status, "PAID_LOCKED"), eq(escrows.status, "DISPUTED"))
        )
    });

    if (activeEscrows) throw new Error("Transactions en cours. Modification impossible.");

    await db.update(users).set({ momoNumber: normalizedPhone, phone: normalizedPhone }).where(eq(users.id, user.id));
    revalidatePath("/dashboard");
    return { success: true };
}

export async function updateProfileImageAction(imageUrl: string | null) {
    const { user } = await ensureAuthenticated();
    await db.update(users).set({ image: imageUrl, updatedAt: new Date() }).where(eq(users.id, user.id));
    revalidatePath("/dashboard");
    return { success: true };
}

// --- ACTIONS ADMIN ---

export async function toggleUserBanAction(userId: string, reason?: string) {
    await ensureAuthenticated("ADMIN");

    const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
    if (!user) throw new Error("Utilisateur non trouvé");

    const newBanStatus = !user.isBanned;
    await db.update(users).set({ 
        isBanned: newBanStatus,
        banReason: newBanStatus ? (reason || "Violation des CGU") : null,
        bannedAt: newBanStatus ? new Date() : null
    }).where(eq(users.id, userId));

    if (newBanStatus && user.email) {
        sendEmail({
            to: user.email,
            subject: "Suspension de votre compte Safe-Deal ⚠️",
            html: templates.accountSuspended(reason || "Violation des conditions d'utilisation.")
        });
    }

    revalidatePath("/dashboard/admin");
    return { success: true };
}

export async function resolveDisputeAction(escrowId: string, resolution: "RELEASE" | "REFUND") {
    await ensureAuthenticated("ADMIN");

    const escrow = await db.query.escrows.findFirst({
        where: eq(escrows.id, escrowId),
        with: { vendeur: true }
    });

    if (!escrow) throw new Error("Transaction non trouvée");
    const newStatus = resolution === "RELEASE" ? "RELEASED" : "REFUNDED";

    await db.update(escrows).set({ status: newStatus, updatedAt: new Date() }).where(eq(escrows.id, escrowId));

    revalidatePath("/dashboard/admin");
    return { success: true };
}

export async function cleanDatabaseAction() {
  await ensureAuthenticated("ADMIN");
  
  await db.delete(disputes);
  await db.delete(escrows);
  await db.delete(sessions);
  await db.delete(accounts);
  await db.delete(verifications);
  await db.delete(users);

  revalidatePath("/");
  redirect("/auth");
}

export async function markMessagesAsReadAction(escrowId: string, role: "BUYER" | "SELLER" | "ADMIN") {
    await db.update(disputeMessages)
        .set({ isRead: true })
        .where(and(eq(disputeMessages.escrowId, escrowId), not(eq(disputeMessages.role, role))));
    return { success: true };
}

export async function sendDisputeMessageAction(escrowId: string, message: string, role: "BUYER" | "SELLER" | "ADMIN", email?: string) {
    const session = await auth.api.getSession({ headers: headers() }).catch(() => null);
    
    await db.insert(disputeMessages).values({
        escrowId,
        senderId: session?.user?.id || null,
        senderEmail: session?.user?.email || email || null,
        role,
        message,
        createdAt: new Date()
    });

    revalidatePath(`/success-payment/${escrowId}`);
    revalidatePath(`/dashboard/admin`);
    return { success: true };
}

export async function submitReviewAction(escrowId: string, vendeurId: string, note: number, comment?: string) {
    const existing = await db.query.reviews.findFirst({ where: eq(reviews.escrowId, escrowId) });
    if (existing) throw new Error("Avis déjà laissé.");

    await db.insert(reviews).values({ escrowId, vendeurId, note, commentaire: comment, createdAt: new Date() });
    return { success: true };
}

export async function submitKYCAction(formData: FormData) {
    const { user } = await ensureAuthenticated();
    const idNumber = formData.get("idNumber") as string;
    const file = formData.get("idCardFile") as File;
    
    if (!idNumber || idNumber.length < 10) throw new Error("Numéro invalide.");
    if (!file || file.size === 0) throw new Error("Justificatif requis.");

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileName = `kyc-${user.id}-${Date.now()}.${file.name.split('.').pop()}`;
    const filePath = path.join(process.cwd(), "public", "uploads", "kyc", fileName);

    await fs.writeFile(filePath, buffer);

    await db.update(users).set({ 
        idCardNumber: idNumber,
        kycDocumentUrl: `/uploads/kyc/${fileName}`,
        kycStatus: "PENDING",
        updatedAt: new Date()
    }).where(eq(users.id, user.id));

    revalidatePath("/dashboard/profile");
    return { success: true };
}

export async function toggleUserRoleAction(userId: string) {
    await ensureAuthenticated("ADMIN");
    const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
    if (!user) throw new Error("Utilisateur non trouvé");

    await db.update(users).set({ role: user.role === "ADMIN" ? "USER" : "ADMIN" }).where(eq(users.id, userId));
    revalidatePath("/dashboard/admin");
    return { success: true };
}

export async function initiateSubscriptionAction() {
    const { user } = await ensureAuthenticated();

    if (process.env.NEXT_PUBLIC_MOCK_PAYMENT === "true") {
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30);
        await db.update(users).set({ plan: "PRO", planStatus: "ACTIVE", planExpiresAt: expiresAt, updatedAt: new Date() }).where(eq(users.id, user.id));
        revalidatePath("/dashboard");
        redirect("/dashboard/profile?success=subscription");
    }

    try {
        const transaction = await Transaction.create({
            description: `Abonnement Safe-Deal PRO`,
            amount: 2000,
            currency: { iso: "XOF" },
            customer: { email: user.email },
            callback_url: `${process.env.BETTER_AUTH_URL}/dashboard/profile?success=subscription`,
        });
        const token = await transaction.generateToken();
        redirect(token.url);
    } catch (err: any) {
        if (err.digest?.startsWith("NEXT_REDIRECT")) throw err;
        throw new Error("Erreur FedaPay");
    }
}

export async function openDisputeAction(escrowId: string, raison: string) {
    const escrow = await db.query.escrows.findFirst({ where: eq(escrows.id, escrowId), with: { vendeur: true } });
    if (!escrow || escrow.status !== "PAID_LOCKED") throw new Error("Action impossible");

    const autoResolveAt = new Date();
    autoResolveAt.setHours(autoResolveAt.getHours() + 48);

    await db.update(escrows).set({ status: "DISPUTED", disputeOpenedAt: new Date(), disputeAutoResolveAt: autoResolveAt, updatedAt: new Date() }).where(eq(escrows.id, escrowId));

    if (escrow.vendeur?.email) {
        sendEmail({ to: escrow.vendeur.email, subject: "⚠️ Litige ouvert", html: templates.disputeOpened(escrow.titre, raison, autoResolveAt.toLocaleString()) });
    }

    revalidatePath("/dashboard");
    revalidatePath(`/success-payment/${escrowId}`);
    return { success: true };
}
