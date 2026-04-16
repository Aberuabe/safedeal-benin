import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
    // Utilise l'URL actuelle du navigateur si disponible, sinon l'URL configurée
    baseURL: typeof window !== "undefined" ? window.location.origin : (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
});
