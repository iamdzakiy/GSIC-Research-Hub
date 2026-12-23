"use client";
import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Open dialogs, topmost last. Only the top one reacts to keys, so a confirm can sit on an editor. */
const stack: object[] = [];

/** The behaviour every dialog and drawer needs: focus moves in, Tab stays in, Escape closes, the page behind does not scroll, focus returns. */
export function useDialog(ref: RefObject<HTMLElement>, open: boolean, onClose: () => void) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const me = {};
    stack.push(me);
    const back = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const items = () => Array.from(ref.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter((e) => e.offsetParent !== null);
    (ref.current?.querySelector<HTMLElement>("[data-autofocus], input, select, textarea") ?? items()[0])?.focus();
    const key = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== me) return;
      if (e.key === "Escape") { e.stopPropagation(); close.current(); return; }
      if (e.key !== "Tab") return;
      const f = items();
      if (!f.length) return;
      const at = f.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && at <= 0) { e.preventDefault(); f[f.length - 1]!.focus(); }
      else if (!e.shiftKey && (at === -1 || at === f.length - 1)) { e.preventDefault(); f[0]!.focus(); }
    };
    document.addEventListener("keydown", key, true);
    return () => { stack.splice(stack.indexOf(me), 1); document.removeEventListener("keydown", key, true); document.body.style.overflow = overflow; back?.focus(); };
  }, [open, ref]);
}
