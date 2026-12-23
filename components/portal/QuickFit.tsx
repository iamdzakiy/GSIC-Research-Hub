"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Sparkles } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { cn } from "@/lib/cn";
import { INTERESTS, labelOf } from "@/lib/profile-options";
import { T } from "@/lib/text";

/** One-tap filters built from the signed-in profile (major and interests). Writes the same `?q=` the search box uses. */
export default function QuickFit() {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  if (loading) return null;

  if (!user) {
    return (
      <p className="mt-3 text-sm text-slate-600">
        <Sparkles className="mr-1 inline h-4 w-4 text-brand-600" aria-hidden="true" />
        <Link href={`/auth?mode=signin&next=${encodeURIComponent(pathname)}`} className="font-medium text-brand-700 hover:underline">Sign in</Link> for quick filters that match your major and interests.
      </p>
    );
  }

  const chips = [userProfile?.major, ...(userProfile?.interests ?? []).map((i) => labelOf(INTERESTS, i))].filter((v): v is string => !!v && v.trim().length > 0).slice(0, 6);
  if (!chips.length) {
    return (
      <p className="mt-3 text-sm text-slate-600">
        <Sparkles className="mr-1 inline h-4 w-4 text-brand-600" aria-hidden="true" />
        Add your major and interests to <Link href="/settings#hub" className="font-medium text-brand-700 hover:underline">your profile</Link> to get quick filters here.
      </p>
    );
  }

  const current = sp.get("q") ?? "";
  const go = (q: string) => {
    const p = new URLSearchParams(sp.toString());
    p.delete("page");
    if (q && q !== current) p.set("q", q); else p.delete("q");
    const qs = p.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label={T.quickFit.group}>
      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500"><Sparkles className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />{T.quickFit.fits}</span>
      {chips.map((c) => (
        <button key={c} type="button" onClick={() => go(c)} aria-pressed={current === c}
          className={cn("press rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600", current === c ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-brand-600 hover:text-brand-700")}>
          {c}
        </button>
      ))}
    </div>
  );
}
