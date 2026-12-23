"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import DialogHost from "@/components/ui/Dialogs";
import { cn } from "@/lib/cn";

type Tone = "success" | "error" | "info";
export interface ToastAction { label: string; onClick?: () => void; href?: string }
interface ToastItem { id: number; tone: Tone; message: string; action?: ToastAction }
interface Ctx { toast: (tone: Tone, message: string, action?: ToastAction) => void }

const ToastContext = createContext<Ctx | null>(null);

export function useToast(): Ctx {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within <ToastProvider>");
  return ctx;
}

const ICON = { success: CheckCircle2, error: AlertCircle, info: Info } as const;
const TONE: Record<Tone, string> = {
  success: "border-mint-300 bg-mint-50 text-mint-900",
  error: "border-rose-200 bg-rose-50 text-rose-800",
  info: "border-slate-200 bg-white text-slate-800",
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);

  const dismiss = useCallback((id: number) => setItems((l) => l.filter((t) => t.id !== id)), []);
  const toast = useCallback(
    (tone: Tone, message: string, action?: ToastAction) => {
      const id = ++seq.current;
      setItems((l) => [...l.slice(-3), { id, tone, message, action }]);
      setTimeout(() => dismiss(id), action ? 8000 : tone === "error" ? 7000 : 4500);
    },
    [dismiss]
  );
  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[1090] flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6 md:bottom-4" aria-live="polite">
        {items.map((t) => {
          const Icon = ICON[t.tone];
          return (
            <div key={t.id} role={t.tone === "error" ? "alert" : "status"} className={cn("pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-lift pop", TONE[t.tone])}>
              <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p className="flex-1">{t.message}</p>
              {t.action && (t.action.href
                ? <a href={t.action.href} onClick={() => dismiss(t.id)} className="shrink-0 font-semibold underline underline-offset-2">{t.action.label}</a>
                : <button type="button" onClick={() => { t.action?.onClick?.(); dismiss(t.id); }} className="shrink-0 font-semibold underline underline-offset-2">{t.action.label}</button>)}
              <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss" className="opacity-60 hover:opacity-100">
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
      <DialogHost />
    </ToastContext.Provider>
  );
}
