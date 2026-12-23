import type { Metadata } from "next";
import SiteFooter from "@/components/portal/SiteFooter";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata: Metadata = { robots: { index: false } };

/** Shell for the two pages that bring their own header: admin and documents. */
export default function LegacyLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <div className="relative z-10 flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
        <div id="main-content" className="flex-1">{children}</div>
        <SiteFooter />
      </div>
    </ToastProvider>
  );
}
