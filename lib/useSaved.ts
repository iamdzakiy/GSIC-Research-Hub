"use client";
// The signed-in user's saved list, fetched once and shared by every card and panel on the page.
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useAuth } from "@/components/AuthContext";
import { apiFetch } from "@/lib/apiFetch";

export interface SavedItem { id: string; slug: string; title: string; organizer: string; deadline: string; type: string; requiredDocuments: string[]; stage: string; checkedDocs: string[] }

const EMPTY: SavedItem[] = [];
let items: SavedItem[] = EMPTY;
let owner: string | null = null;
const listeners = new Set<() => void>();
const publish = (next: SavedItem[]) => { items = next; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

async function load() {
  const r = await apiFetch("/api/saved");
  if (r.ok) publish(((await r.json()).saved ?? []) as SavedItem[]);
}

export function useSaved() {
  const { user, loading } = useAuth();
  const list = useSyncExternalStore(subscribe, () => items, () => EMPTY);

  useEffect(() => {
    const id = user?.id ?? null;
    if (id === owner) return;
    owner = id;
    publish(EMPTY);
    if (id) load().catch(() => { owner = null; });
  }, [user]);

  /** Optimistic: the list changes at once and is restored if the server says no. */
  const send = useCallback(async (method: "POST" | "DELETE" | "PATCH", body: Record<string, unknown>, optimistic: (l: SavedItem[]) => SavedItem[]) => {
    const before = items;
    publish(optimistic(before));
    const res = await apiFetch("/api/saved", { method, body: JSON.stringify(body) }).catch(() => null);
    if (!res?.ok) { publish(before); return false; }
    if (method === "POST") await load().catch(() => undefined);
    return true;
  }, []);

  return { user, loading, list, send };
}
