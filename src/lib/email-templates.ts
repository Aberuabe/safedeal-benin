interface EmailLayoutProps {
    title: string;
    content: string;
    ctaText?: string;
    ctaUrl?: string;
  }
  
  function emailLayout({ title, content, ctaText, ctaUrl }: EmailLayoutProps) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title}</title>
      </head>
      <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; margin: 0; padding: 0;">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; padding: 20px;">
          <tr>
            <td align="center">
              <table width="600" border="0" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 24px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
                <!-- Header -->
                <tr>
                  <td style="background-color: #059669; padding: 40px 20px; text-align: center;">
                    <div style="font-size: 24px; font-weight: 900; color: #ffffff; letter-spacing: -0.05em;">🛡️ Safe-Deal Bénin</div>
                  </td>
                </tr>
                <!-- Body -->
                <tr>
                  <td style="padding: 40px 30px;">
                    <h1 style="font-size: 22px; font-weight: 800; color: #1e293b; margin-top: 0;">${title}</h1>
                    <div style="font-size: 16px; line-height: 1.6; color: #475569; margin-bottom: 30px;">
                      ${content}
                    </div>
                    ${ctaText && ctaUrl ? `
                      <table border="0" cellspacing="0" cellpadding="0" style="margin-top: 20px;">
                        <tr>
                          <td align="center" style="border-radius: 12px;" bgcolor="#059669">
                            <a href="${ctaUrl}" target="_blank" style="font-size: 16px; font-weight: bold; color: #ffffff; text-decoration: none; padding: 16px 32px; display: inline-block;">
                              ${ctaText}
                            </a>
                          </td>
                        </tr>
                      </table>
                    ` : ''}
                  </td>
                </tr>
                <!-- Footer -->
                <tr>
                  <td style="background-color: #f1f5f9; padding: 30px; text-align: center;">
                    <p style="font-size: 12px; color: #94a3b8; margin: 0;">
                      Safe-Deal Bénin - Le Tiers de Confiance National.<br>
                      Conforme au Code du Numérique du Bénin.
                    </p>
                    <div style="margin-top: 15px; display: flex; justify-content: center; gap: 10px;">
                        <div style="width: 20px; h-3px; background-color: #059669;"></div>
                        <div style="width: 20px; h-3px; background-color: #FCD116;"></div>
                        <div style="width: 20px; h-3px; background-color: #E8112D;"></div>
                    </div>
                    <div style="margin-top: 15px;">
                      <a href="${process.env.BETTER_AUTH_URL}/cgu" style="font-size: 12px; color: #059669; text-decoration: none; font-weight: bold;">Conditions Générales</a>
                    </div>
                  </td>
                </tr>
              </table>
              <p style="font-size: 11px; color: #cbd5e1; margin-top: 20px; text-align: center;">
                Ceci est un email automatique, merci de ne pas y répondre directement.
              </p>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;
  }
  
  export const templates = {
    escrowCreated: (titre: string, montant: number, url: string) => emailLayout({
      title: "Votre lien de paiement est prêt !",
      content: `Vous venez de créer un lien sécurisé pour <b>${titre}</b> d'un montant de <b>${montant.toLocaleString()} FCFA</b>.<br><br>Partagez ce lien avec votre acheteur pour qu'il puisse payer par Mobile Money en toute sécurité.`,
      ctaText: "Gérer ma vente",
      ctaUrl: url
    }),
    
    paymentReceivedBuyer: (titre: string, montant: number, url: string) => emailLayout({
      title: "Paiement confirmé !",
      content: `Nous avons bien reçu votre paiement de <b>${montant.toLocaleString()} FCFA</b> pour <b>${titre}</b>.<br><br>L'argent est désormais bloqué par Safe-Deal. Vous devez confirmer la réception du colis pour que le vendeur puisse recevoir ses fonds.`,
      ctaText: "Suivre mon colis",
      ctaUrl: url
    }),
  
    paymentReceivedSeller: (titre: string, montant: number) => emailLayout({
      title: "L'acheteur a payé !",
      content: `Bonne nouvelle ! L'acheteur a réglé la somme de <b>${montant.toLocaleString()} FCFA</b> pour <b>${titre}</b>.<br><br>Les fonds sont sécurisés par Safe-Deal. Vous pouvez maintenant procéder à l'expédition du colis. Dès que l'acheteur validera la réception, vous recevrez votre argent.`,
      ctaText: "Voir mon Dashboard",
      ctaUrl: `${process.env.BETTER_AUTH_URL}/dashboard`
    }),
  
    fundsReleased: (titre: string, montantNet: number) => emailLayout({
      title: "Argent viré sur votre compte ! 💸",
      content: `L'acheteur a confirmé avoir reçu le colis pour <b>${titre}</b>.<br><br>Le montant net de <b>${montantNet.toLocaleString()} FCFA</b> a été viré sur votre numéro Mobile Money. Il devrait apparaître sur votre solde sous peu.`,
      ctaText: "Consulter mon solde",
      ctaUrl: `${process.env.BETTER_AUTH_URL}/dashboard`
    }),
  
    disputeOpened: (titre: string, raison: string, autoResolveDate: string) => emailLayout({
      title: "⚠️ Litige ouvert sur une vente",
      content: `L'acheteur de <b>${titre}</b> a ouvert un litige.<br><br><b>Raison invoquée :</b> "${raison}"<br><br>Le paiement est actuellement gelé. Nous vous conseillons de contacter l'acheteur pour résoudre le problème. Sans action de votre part d'ici le <b>${autoResolveDate}</b>, notre service d'arbitrage prendra une décision finale.`,
      ctaText: "Gérer le litige",
      ctaUrl: `${process.env.BETTER_AUTH_URL}/dashboard`
    }),

    subscriptionActivated: () => emailLayout({
      title: "Bienvenue chez Safe-Deal PRO ! 🚀",
      content: `Votre abonnement PRO a été activé avec succès.<br><br><b>Vos nouveaux avantages :</b><br>• Commission réduite à <b>1%</b> sur toutes vos ventes.<br>• Badge <b>Vendeur Vérifié</b> sur vos liens.<br>• Traitement prioritaire de vos retraits MoMo.<br><br>Merci de votre confiance !`,
      ctaText: "Accéder au Dashboard",
      ctaUrl: `${process.env.BETTER_AUTH_URL}/dashboard`
    }),

    accountSuspended: (reason: string) => emailLayout({
      title: "Suspension de votre compte Safe-Deal ⚠️",
      content: `Nous vous informons que votre accès à la plateforme <b>Safe-Deal Bénin</b> a été suspendu avec effet immédiat.<br><br><b>Motif de la restriction :</b><br><i style="color: #dc2626;">"${reason}"</i><br><br>Cette mesure est prise pour garantir la sécurité de nos utilisateurs et le respect du <b>Code du Numérique</b> au Bénin. Si vous souhaitez contester cette décision, vous pouvez contacter notre service de médiation.`,
      ctaText: "Contester la décision",
      ctaUrl: `https://wa.me/2290167750083`
    })
  };
