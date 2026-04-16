import { db } from "@/db";
import { escrows } from "@/db/schema";
import { eq, and, lt, isNotNull } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  // Sécurité simple: Vérifier une clé secrète dans les headers pour éviter que n'importe qui appelle l'API
  // Dans Vercel, on utiliserait process.env.CRON_SECRET
  const authHeader = req.headers.get('authorization');
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const now = new Date();

    // Trouver tous les litiges ouverts ayant dépassé la date de résolution automatique
    const disputesToResolve = await db.query.escrows.findMany({
      where: and(
        eq(escrows.status, "DISPUTED"),
        isNotNull(escrows.disputeAutoResolveAt),
        lt(escrows.disputeAutoResolveAt, now)
      )
    });

    if (disputesToResolve.length === 0) {
      return NextResponse.json({ message: "Aucun litige à résoudre." });
    }

    let resolvedCount = 0;

    for (const escrow of disputesToResolve) {
      // LOGIQUE PAR DÉFAUT : Si pas de résolution après 48h, on rembourse l'acheteur 
      // (Politique de protection acheteur stricte pour encourager la confiance au Bénin)
      await db.update(escrows)
        .set({ 
            status: "REFUNDED", 
            updatedAt: new Date() 
        })
        .where(eq(escrows.id, escrow.id));
      
      resolvedCount++;
      console.log(`[CRON] Litige auto-résolu (Remboursement): ${escrow.id}`);
    }

    return NextResponse.json({ 
      success: true, 
      resolved: resolvedCount 
    });

  } catch (error) {
    console.error("[CRON Error]:", error);
    return NextResponse.json({ error: "Cron job failed" }, { status: 500 });
  }
}
