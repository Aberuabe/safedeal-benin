import { db } from "../src/db";
import { users } from "../src/db/schema";
import { eq } from "drizzle-orm";

async function makeAdmin() {
  const email = process.argv[2];
  if (!email) {
    console.error("Veuillez fournir un email : npm run make-admin -- user@example.com");
    process.exit(1);
  }

  console.log(`⏳ Promotion de l'utilisateur ${email} au rang ADMIN...`);

  try {
    const result = await db.update(users)
      .set({ role: "ADMIN" })
      .where(eq(users.email, email))
      .returning();

    if (result.length > 0) {
      console.log(`✅ Succès ! ${email} est maintenant ADMINISTRATEUR.`);
    } else {
      console.error(`❌ Utilisateur non trouvé avec l'email : ${email}`);
    }
  } catch (error) {
    console.error("❌ Erreur lors de la promotion :", error);
  }
}

makeAdmin();
