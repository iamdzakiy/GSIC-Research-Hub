"use client";
// The few pieces every admin screen shares, on the same tokens as the public site.
import { useId } from "react";
import { cn } from "@/lib/cn";
import { extractError } from "@/lib/apiFetch";
import { confirmDialog } from "@/components/ui/Dialogs";
import type { useToast } from "@/components/ui/Toast";

export const panel = "rounded-2xl border border-slate-200 bg-white p-5 text-ink sm:p-6";
export const smallBtn = "press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-ink-2 hover:border-brand-600 disabled:opacity-50";
export const smallPrimary = "press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50";
export const dangerBtn = "press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50";
export const control = "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-ink placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

export const day = (s: string) => new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });
/** The end of a picked day in Jakarta, which is what a deadline "on 5 March" means. */
export const endOfDayWib = (d: string) => new Date(`${d}T23:59:00+07:00`).toISOString();
export const tomorrow = () => new Date(Date.now() + 86_400_000 + 7 * 3_600_000).toISOString().slice(0, 10);

export function Panel({ title, count, hint, action, children, className }: { title: string; count?: number; hint?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn(panel, className)}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0"><h2 className="font-display text-lg font-semibold">{title}{count !== undefined && <span className="tnum ml-2 font-normal text-ink-3">{count}</span>}</h2>{hint && <p className="mt-0.5 text-sm text-ink-3">{hint}</p>}</div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Labeled({ label, error, className, children }: { label: string; error?: string; className?: string; children: (id: string) => React.ReactNode }) {
  const id = useId();
  return <div className={className}><label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">{label}</label>{children(id)}{error && <p role="alert" className="mt-1.5 text-xs text-rose-600">{error}</p>}</div>;
}

export const Empty = ({ children }: { children: React.ReactNode }) => <p className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-ink-3">{children}</p>;
export const Rows = ({ n = 4 }: { n?: number }) => <div className="space-y-2" aria-busy="true">{Array.from({ length: n }, (_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>;

/** Every delete names what goes, asks in the page and says how it went. */
export async function deleteWithConfirm(name: string, remove: () => Promise<unknown>, toast: ReturnType<typeof useToast>["toast"], body = "This cannot be undone.") {
  if (!(await confirmDialog({ title: `Delete "${name}"?`, body, action: "Delete", danger: true }))) return false;
  try { await remove(); toast("success", `"${name}" deleted.`); return true; } catch (e) { toast("error", e instanceof Error && e.message ? e.message : `Could not delete "${name}". Try again.`); return false; }
}

export async function readJson<T>(r: Response): Promise<T> {
  if (!r.ok) throw new Error(await extractError(r));
  return (await r.json()) as T;
}
