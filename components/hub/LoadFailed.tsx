"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { CloudOff, RotateCw } from "lucide-react";
import { cn } from "@/lib/cn";

/** Shown when data could not be read. Never use an empty list for this: "nothing here" and "we could not check" are different answers. */
export default function LoadFailed({ what, still = [], className, onRetry }: {
  what: string; still?: { href: string; label: string }[]; className?: string; onRetry?: () => void;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div role="alert" className={cn("rounded-xl border border-warning/40 bg-warning-50 p-5 sm:p-6", className)}>
      <p className="flex items-center gap-2 font-semibold text-slate-900"><CloudOff className="h-5 w-5 shrink-0 text-warning-800" aria-hidden="true" />{what} could not be loaded</p>
      <p className="mt-1 text-sm leading-6 text-slate-700">The problem is on our side or your connection, not your filters. Nothing you saved is lost.</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" disabled={pending} onClick={() => (onRetry ? onRetry() : start(() => router.refresh()))} className="press inline-flex h-11 items-center gap-2 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
          <RotateCw className={cn("h-4 w-4", pending && "animate-spin")} aria-hidden="true" />{pending ? "Trying again" : "Try again"}
        </button>
        {still.length > 0 && <p className="text-sm text-slate-700">Still working: {still.map((s, i) => <span key={s.href}>{i > 0 && ", "}<Link href={s.href} className="font-medium text-brand-700 underline underline-offset-2">{s.label}</Link></span>)}</p>}
      </div>
    </div>
  );
}
