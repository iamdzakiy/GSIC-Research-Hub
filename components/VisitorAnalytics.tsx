// Cookieless page-view counts (Vercel Web Analytics, loaded from our own domain, no package needed).
// Query strings and one-off codes are removed before anything is sent. See lib/clean-url.ts.
import Script from "next/script";
import { CLEAN_URL_SNIPPET } from "@/lib/clean-url";

export default function VisitorAnalytics() {
  if (!process.env.VERCEL) return null;
  return (
    <>
      <Script id="va-setup" strategy="afterInteractive">{CLEAN_URL_SNIPPET}</Script>
      <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
    </>
  );
}
