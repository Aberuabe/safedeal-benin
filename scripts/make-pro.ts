import { db } from "../src/db";
import { users } from "../src/db/schema";
import { eq } from "drizzle-orm";

async function makePro() {
  const email = process.argv[2];
  if (!email) {
    console.error("Veuillez fournir un email : npx tsx scripts/make-pro.ts user@example.com");
    process.exit(1);
  }

  console.log(`⏳ Promotion de l'utilisateur ${email} au rang PRO...`);

  try {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const result = await db.update(users)
      .set({ 
        plan: "PRO", 
        planStatus: "ACTIVE",
        planExpiresAt: expiresAt
      })
      .where(eq(users.email, email))
      .returning();

    if (result.length > 0) {
      console.log(`✅ Succès ! ${email} est maintenant VENDEUR PRO.`);
    } else {
      console.error(`❌ Utilisateur non trouvé avec l'email : ${email}`);
    }
  } catch (error) {
    console.error("❌ Erreur lors de la promotion PRO :", error);
  }
}

makePro();
