import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthContext";
import VisitorAnalytics from "@/components/VisitorAnalytics";
import MotionProvider from "@/components/motion/MotionProvider";
import ViewTransitions from "@/components/motion/ViewTransitions";
import { HERO_SCRIPT } from "@/lib/hero";
import { TOUR_SCRIPT } from "@/lib/tour";
import { siteBase } from "@/lib/site";

// Display: Bricolage Grotesque (headings, numbers). Text: Plus Jakarta Sans (designed in Jakarta). Labels: IBM Plex Mono.
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap", weight: ["500", "600", "700", "800"] });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap", weight: ["500"] });

export const viewport: Viewport = { themeColor: "#3352CD", width: "device-width", initialScale: 1 };

export const metadata: Metadata = {
  applicationName: "GSIC Hub",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "GSIC Hub", statusBarStyle: "default" },
  metadataBase: siteBase(),
  // Set GOOGLE_SITE_VERIFICATION in Vercel to the code Google Search Console gives for the "HTML tag" method.
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
  title: "GSIC Hub · Ganesha Students Innovation Center",
  description:
    "Scholarships, competitions, research grants and careers for ITB students, plus the GSIC PKM Bootcamp and Sandbox.",
  authors: [{ name: "GSIC Hub" }],
  // No title or description here: Next fills them from each page's own.
  openGraph: { siteName: "GSIC Hub", type: "website", locale: "en_US" },
  // The mark sits on a white tile so it stays visible on dark browser tabs; 16 to 48 px drop the pulse line, which blurs at that size.
  // "?v=" busts the browser's very sticky favicon cache; bump it when the files change.
  icons: {
    icon: [
      { url: "/favicon.ico?v=5", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/favicon-48.png?v=5", sizes: "48x48", type: "image/png" },
      { url: "/favicon-192.png?v=5", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png?v=5" }],
  },
};

// Route groups own their shell:
//   (portal) -> light directory/blog/auth experience
//   (legacy) -> admin and documents, which bring their own header
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${jakarta.variable} ${mono.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: HERO_SCRIPT + TOUR_SCRIPT }} />
        <MotionProvider><ViewTransitions /><AuthProvider>{children}</AuthProvider></MotionProvider>
        <VisitorAnalytics />
      </body>
    </html>
  );
}
