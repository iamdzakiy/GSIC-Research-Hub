"use client";
import { useEffect, useRef } from "react";
import { confirmDialog } from "@/components/ui/Dialogs";

const dirty = new Set<object>();
export const hasUnsaved = () => dirty.size > 0;

/** True when it is fine to leave: nothing is unsaved, or the person chose to drop it. */
export async function canLeave(): Promise<boolean> {
  if (!dirty.size) return true;
  const ok = await confirmDialog({ title: "Leave without saving?", body: "What you typed in this form will be lost.", action: "Leave", danger: true });
  if (ok) dirty.clear();
  return ok;
}

/** Warns before a form with unsaved changes is left by closing the tab, following a link, or switching admin screens. */
export function useUnsavedGuard(isDirty: boolean) {
  const key = useRef({});
  useEffect(() => {
    const k = key.current;
    if (isDirty) dirty.add(k); else dirty.delete(k);
    return () => { dirty.delete(k); };
  }, [isDirty]);
  useEffect(() => {
    if (!isDirty) return;
    const unload = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    const click = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download") || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault(); e.stopPropagation();
      void canLeave().then((ok) => { if (ok) window.location.assign(a.href); });
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => { window.removeEventListener("beforeunload", unload); document.removeEventListener("click", click, true); };
  }, [isDirty]);
}
