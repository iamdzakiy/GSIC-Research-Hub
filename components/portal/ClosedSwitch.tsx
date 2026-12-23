"use client";
import { useUrlParams } from "@/components/portal/useUrlParams";
import { cn } from "@/lib/cn";

/** Closed listings stay out of the way until asked for. The count says what is hidden. */
export default function ClosedSwitch({ on, count }: { on: boolean; count: number }) {
  const { update, pending } = useUrlParams();
  if (!count && !on) return null;
  return (
    <button type="button" role="switch" aria-checked={on} aria-busy={pending} onClick={() => update((p) => { if (on) { p.delete("closed"); p.delete("status"); } else p.set("closed", "1"); }, "replace")}
      className="inline-flex min-h-11 items-center gap-2.5 text-sm font-medium text-slate-700">
      <span aria-hidden="true" className={cn("relative h-6 w-10 rounded-full transition-colors", on ? "bg-brand-600" : "bg-slate-300")}><span className={cn("absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform", on && "translate-x-4")} /></span>
      Show closed <span className="tnum text-slate-500">({count})</span>
    </button>
  );
}
