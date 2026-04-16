import nodemailer from "nodemailer";

// Configuration du transporteur SMTP
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true", 
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    rejectUnauthorized: false // Ignore les erreurs de certificat auto-signé
  }
});

/**
 * Envoie un email transactionnel (Côté Serveur uniquement)
 */
export async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
  if (!process.env.SMTP_USER) {
    console.warn("[Notifications] SMTP non configuré. Email non envoyé à:", to);
    return;
  }

  try {
    const info = await transporter.sendMail({
      from: `"Safe-Deal Bénin" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
    console.log("[Notifications] Email envoyé: %s", info.messageId);
    return info;
  } catch (error) {
    console.error("[Notifications] Erreur envoi email:", error);
  }
}
