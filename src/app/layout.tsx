import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Safe-Deal Bénin | Tiers de Confiance",
  description: "Sécurisez vos transactions WhatsApp et Facebook au Bénin via MoMo.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Safe-Deal",
  },
  icons: {
    apple: "/icon.svg",
  }
};

export const viewport = {
  themeColor: "#10b981",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="font-sans antialiased text-slate-900 bg-slate-50">
        {children}
        <Toaster position="top-center" richColors expand={true} />
      </body>
    </html>
  );
}
