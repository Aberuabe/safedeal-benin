import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";
import { nanoid } from "nanoid";

export const users = sqliteTable("user", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull(),
  image: text("image"),
  phone: text("phone").unique(),
  isPhoneVerified: integer("is_phone_verified", { mode: "boolean" }),
  
  // --- NOUVEAUX CHAMPS ABONNEMENT & COMPLIANCE ---
  role: text("role").default("USER"), // USER, ADMIN, AGENT
  plan: text("plan").default("FREE"), // FREE, PRO
  planStatus: text("plan_status").default("INACTIVE"), // ACTIVE, EXPIRED, INACTIVE
  planExpiresAt: integer("plan_expires_at", { mode: "timestamp" }),
  isBanned: integer("is_banned", { mode: "boolean" }).default(false),
  banReason: text("ban_reason"),
  bannedAt: integer("banned_at", { mode: "timestamp" }),
  
  // KYC (Know Your Customer) - Loi Numérique Bénin
  isVerified: integer("is_verified", { mode: "boolean" }).default(false),
  kycStatus: text("kyc_status").default("NONE"), // NONE, PENDING, VERIFIED, REJECTED
  idCardNumber: text("id_card_number"), // CIP ou Biométrique
  kycDocumentUrl: text("kyc_document_url"), // URL ou base64 du justificatif
  momoNumber: text("momo_number"), // Numéro de retrait favori
  
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export const sessions = sqliteTable("session", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => users.id),
});

export const accounts = sqliteTable("account", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => users.id),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp" }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp" }),
  scope: text("scope"),
  password: text("password"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export const verifications = sqliteTable("verification", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const escrows = sqliteTable("escrows", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  vendeurId: text("vendeur_id").references(() => users.id),
  acheteurId: text("acheteur_id").references(() => users.id), // Si l'acheteur se connecte aussi

  titre: text("titre").notNull(),
  description: text("description"),
  
  montant: real("montant").notNull(),
  commission: real("commission").notNull(),
  commissionRate: real("commission_rate").notNull().default(0.03), // 0.03 (3%) ou 0.01 (1%)
  
  status: text("status").default("PENDING"), // PENDING, PAID_LOCKED, RELEASED, DISPUTED, REFUNDED, CANCELED
  
  // Sécurité Usage Unique
  buyerEmail: text("buyer_email"), // Email de l'acheteur qui a "pris" le lien
  buyerPhone: text("buyer_phone"), // Téléphone/WhatsApp de l'acheteur
  usedAt: integer("used_at", { mode: "timestamp" }), // Date à laquelle le processus a commencé

  // Infos Paiement
  fedaPayId: text("fedapay_id"),
  momoVendeurAtCreation: text("momo_vendeur_at_creation"), // Capture du numéro MoMo au moment de la création du lien

  // Litiges
  disputeOpenedAt: integer("dispute_opened_at", { mode: "timestamp" }),
  disputeAutoResolveAt: integer("dispute_auto_resolve_at", { mode: "timestamp" }), // +48h
  
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const usersRelations = relations(users, ({ many }) => ({
  escrowsAsVendeur: many(escrows, { relationName: "vendeur" }),
  escrowsAsAcheteur: many(escrows, { relationName: "acheteur" }),
}));

export const escrowsRelations = relations(escrows, ({ one, many }) => ({
  vendeur: one(users, {
    fields: [escrows.vendeurId],
    references: [users.id],
    relationName: "vendeur",
  }),
  acheteur: one(users, {
    fields: [escrows.acheteurId],
    references: [users.id],
    relationName: "acheteur",
  }),
  messages: many(disputeMessages),
  reviews: many(reviews),
}));

export const disputes = sqliteTable("disputes", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  escrowId: text("escrow_id").references(() => escrows.id),
  raison: text("raison").notNull(),
  status: text("status").default("OPEN"), // OPEN, RESOLVED, REFUNDED
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const disputeMessages = sqliteTable("dispute_messages", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  escrowId: text("escrow_id").references(() => escrows.id),
  senderId: text("sender_id"), // ID de l'utilisateur (vendeur ou admin)
  senderEmail: text("sender_email"), // Email (pour l'acheteur non connecté)
  role: text("role").notNull(), // BUYER, SELLER, ADMIN
  message: text("message").notNull(),
  attachmentUrl: text("attachment_url"), // Pour les preuves (photo du bordereau)
  isRead: integer("is_read", { mode: "boolean" }).default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const disputeMessagesRelations = relations(disputeMessages, ({ one }) => ({
  escrow: one(escrows, {
    fields: [disputeMessages.escrowId],
    references: [escrows.id],
  }),
}));

export const reviews = sqliteTable("reviews", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  escrowId: text("escrow_id").references(() => escrows.id),
  vendeurId: text("vendeur_id").references(() => users.id),
  acheteurEmail: text("acheteur_email"),
  note: integer("note").notNull(), // 1 à 5
  commentaire: text("commentaire"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const reviewsRelations = relations(reviews, ({ one }) => ({
  escrow: one(escrows, {
    fields: [reviews.escrowId],
    references: [escrows.id],
  }),
  vendeur: one(users, {
    fields: [reviews.vendeurId],
    references: [users.id],
  }),
}));
