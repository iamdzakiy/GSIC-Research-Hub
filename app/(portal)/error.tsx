"use client";
import { useEffect, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import StateScreen from "@/components/portal/StateScreen";

const STILL = [["/research", "Research path"], ["/pkm", "PKM guide"], ["/about", "About GSIC"]] as const;

export default function PageError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  useEffect(() => { console.error(error); }, [error]);
  return (
    <StateScreen tone="rose" title="This page could not be loaded" message="The problem is on our side or your connection. Nothing you saved is lost.">
      <button type="button" disabled={pending} onClick={() => start(() => { router.refresh(); reset(); })} className="press h-11 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">{pending ? "Trying again" : "Try again"}</button>
      <p className="w-full text-sm text-slate-600">Still working: {STILL.map(([href, label], i) => <span key={href}>{i > 0 && ", "}<Link href={href} className="font-medium text-brand-700 underline underline-offset-2">{label}</Link></span>)}</p>
      {error.digest && <p className="w-full text-xs text-slate-500">Reference code: {error.digest}</p>}
    </StateScreen>
  );
}
