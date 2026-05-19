import type { Metadata } from "next";
import { Lato, Cormorant_Garamond } from "next/font/google";
import CookieBanner from "@/components/CookieBanner";
import DisclaimerLegalGlobal from "@/components/DisclaimerLegalGlobal";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import "./globals.css";

const lato = Lato({
  subsets: ["latin"],
  weight: ["300", "400", "700", "900"],
  variable: "--font-lato",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://calculadora-reembolso-fora-rede.tayah.com.br";

const META_TITLE = "Calculadora de Reembolso Fora da Rede · Tayah Advogados";
const META_DESCRIPTION =
  "Pagou hospital particular porque o plano falhou? Descubra em qual de 3 cenários jurídicos seu caso se encaixa e o valor potencial de recuperação.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: META_TITLE,
  description: META_DESCRIPTION,
  openGraph: {
    title: META_TITLE,
    description: META_DESCRIPTION,
    type: "website",
    locale: "pt_BR",
    siteName: "Tayah Advogados",
  },
  twitter: {
    card: "summary_large_image",
    title: META_TITLE,
    description: META_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${lato.variable} ${cormorant.variable}`}>
      <body>
        <Header />
        {children}
        <Footer />
        <DisclaimerLegalGlobal />
        <WhatsAppFloat />
        <CookieBanner />
      </body>
    </html>
  );
}
