import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";
import { users, sessions, accounts, verifications } from "@/db/schema";

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "sqlite",
        schema: {
            user: users,
            session: sessions,
            account: accounts,
            verification: verifications,
        },
    }),
    user: {
        additionalFields: {
            role: {
                type: "string",
                defaultValue: "USER"
            }
        }
    },
    emailAndPassword: {
        enabled: true,
    },
    trustedOrigins: [
        "http://localhost:3000",
        process.env.BETTER_AUTH_URL || "",
    ].filter(Boolean), // Autorise les requêtes depuis localhost et l'URL configurée
});
