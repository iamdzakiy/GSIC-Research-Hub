"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { z } from "zod";
import type { SaveState } from "@/components/motion/SaveStatus";
import { fieldErrors } from "@/lib/validation/auth";

const QUIET_MS = 900;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Only what changed. Keys in one `together` group are always sent as a set, because the server checks them against each other. */
export function changedPatch<T extends Record<string, unknown>>(saved: T, now: T, together: (keyof T)[][] = []): Partial<T> {
  const keys = new Set<keyof T>((Object.keys(now) as (keyof T)[]).filter((k) => !same(saved[k], now[k])));
  for (const g of together) if (g.some((k) => keys.has(k))) g.forEach((k) => keys.add(k));
  return Object.fromEntries([...keys].map((k) => [k, now[k]])) as Partial<T>;
}

/** Splits a patch into what may be saved now and what still needs a fix, so one half-typed link never blocks the rest. */
export function splitValid<T extends Record<string, unknown>>(schema: z.ZodTypeAny, patch: Partial<T>, together: (keyof T)[][] = []): { ok: Partial<T>; errors: Record<string, string> } {
  const r = schema.safeParse(patch);
  if (r.success) return { ok: patch, errors: {} };
  const errors = fieldErrors(r.error);
  const bad = new Set(Object.keys(errors));
  for (const g of together) if (g.some((k) => bad.has(String(k)))) g.forEach((k) => bad.add(String(k)));
  return { ok: Object.fromEntries(Object.entries(patch).filter(([k]) => !bad.has(k))) as Partial<T>, errors };
}

/** Saves 0.9 s after the last change. `values` is null until the stored copy is loaded. */
export function useAutosave<T extends Record<string, unknown>>({ values, schema, together, send }: {
  values: T | null; schema: z.ZodTypeAny; together?: (keyof T)[][]; send: (patch: Partial<T>) => Promise<void>;
}) {
  const [state, setState] = useState<SaveState>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const saved = useRef<T | null>(null);
  const latest = useRef<T | null>(values);
  const busy = useRef(false);
  const sendRef = useRef(send);
  latest.current = values;
  sendRef.current = send;
  if (values && !saved.current) saved.current = values;

  const flush = useCallback(async () => {
    if (busy.current || !saved.current || !latest.current) return;
    const now = latest.current;
    const { ok, errors: bad } = splitValid<T>(schema, changedPatch(saved.current, now, together), together);
    setErrors(bad);
    if (!Object.keys(ok).length) { setState((s) => (Object.keys(bad).length ? "idle" : s)); return; }
    if (navigator.onLine === false) { setState("offline"); return; }
    busy.current = true;
    setState("saving");
    try {
      await sendRef.current(ok);
      saved.current = { ...saved.current, ...ok };
      setState("saved");
    } catch (e) {
      const m = e instanceof Error ? e.message : "Could not save.";
      const key = Object.keys(ok).find((k) => m.toLowerCase().includes(k.toLowerCase().replace("url", "")));
      setErrors((p) => ({ ...p, [key ?? "form"]: m }));
      setState("error");
    } finally {
      busy.current = false;
      if (latest.current !== now) setTimeout(() => void flush(), 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schema]);

  useEffect(() => {
    if (!values || !saved.current || same(values, saved.current)) return;
    const t = setTimeout(() => void flush(), QUIET_MS);
    return () => clearTimeout(t);
  }, [values, flush]);

  // Leaving the page: send what is pending, and warn if something could not be saved.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (saved.current && latest.current && !same(saved.current, latest.current)) { void flush(); e.preventDefault(); e.returnValue = ""; } };
    const online = () => void flush();
    window.addEventListener("beforeunload", warn);
    window.addEventListener("online", online);
    return () => { window.removeEventListener("beforeunload", warn); window.removeEventListener("online", online); void flush(); };
  }, [flush]);

  return { state, errors, flush };
}
