"use client";
// In-page confirm and prompt. Call confirmDialog() or promptDialog() from anywhere; <DialogHost/> (mounted with the toasts) shows them.
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { btnPrimary, btnSecondary, input } from "@/components/hub/buttons";
import { useDialog } from "@/lib/hooks/useDialog";
import { cn } from "@/lib/cn";

interface Ask { title: string; body?: string; action: string; danger?: boolean; field?: { label: string; value?: string; type?: string } }
type Pending = Ask & { done: (value: string | null) => void };
let show: ((p: Pending) => void) | null = null;

const open = (ask: Ask) => new Promise<string | null>((done) => (show ? show({ ...ask, done }) : done(null)));
export const confirmDialog = async (ask: Omit<Ask, "field">) => (await open(ask)) !== null;
export const promptDialog = (ask: Ask & { field: NonNullable<Ask["field"]> }) => open(ask);

export default function DialogHost() {
  const [ask, setAsk] = useState<Pending | null>(null);
  const [value, setValue] = useState("");
  const ref = useRef<HTMLFormElement>(null);
  const id = useId();
  useEffect(() => {
    show = (p) => { setValue(p.field?.value ?? ""); setAsk((old) => { old?.done(null); return p; }); };
    return () => { show = null; };
  }, []);
  const end = useCallback((v: string | null) => setAsk((a) => { a?.done(v); return null; }), []);
  useDialog(ref, !!ask, () => end(null));
  if (!ask) return null;
  return (
    <div className="fade-in fixed inset-0 z-[1100] flex items-end justify-center bg-navy/60 p-4 sm:items-center" onMouseDown={(e) => { if (e.target === e.currentTarget) end(null); }}>
      <form ref={ref} role="alertdialog" aria-modal="true" aria-labelledby={`${id}-t`} aria-describedby={ask.body ? `${id}-b` : undefined} className="pop w-full max-w-md rounded-2xl bg-white p-6 text-ink shadow-lift"
        onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); end(ask.field ? value : "yes"); }}>
        <h2 id={`${id}-t`} className="font-display text-lg font-semibold">{ask.title}</h2>
        {ask.body && <p id={`${id}-b`} className="mt-2 text-sm text-ink-2">{ask.body}</p>}
        {ask.field && <label className="mt-4 block text-sm font-medium">{ask.field.label}<input data-autofocus type={ask.field.type ?? "text"} value={value} onChange={(e) => setValue(e.target.value)} className={cn(input(), "mt-1.5")} /></label>}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" data-autofocus={ask.field ? undefined : true} onClick={() => end(null)} className={btnSecondary}>Cancel</button>
          <button type="submit" className={cn(btnPrimary, ask.danger && "bg-rose-700 hover:bg-rose-800 focus-visible:ring-rose-700")}>{ask.action}</button>
        </div>
      </form>
    </div>
  );
}
