"use client";

import { useCallback, useEffect } from "react";
import { confetti } from "@/lib/confetti";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { useSaved, type SavedItem } from "@/lib/useSaved";
import { cn } from "@/lib/cn";

const stub = (id: string): SavedItem => ({ id, slug: "", title: "", organizer: "", deadline: "", type: "", requiredDocuments: [], stage: "saved", checkedDocs: [] });
const resumed = new Set<string>(); // one auto-save per item, even with two save buttons on the page

/** Save and unsave with an instant answer and an Undo. Signed-out visitors come back from sign-in with the item already saved. */
export function useSaveToggle(id: string, next: string) {
  const { user, loading, list, send } = useSaved();
  const router = useRouter();
  const { toast } = useToast();
  const item = list.find((o) => o.id === id);

  const add = useCallback((from: SavedItem = stub(id)) => send("POST", { opportunityId: id }, (l) => (l.some((o) => o.id === id) ? l : [...l, from])), [id, send]);
  const drop = useCallback(() => send("DELETE", { opportunityId: id }, (l) => l.filter((o) => o.id !== id)), [id, send]);

  const save = useCallback(async (message = "Saved. We email you 7 days and 1 day before it closes.", action?: { label: string; href: string }) => {
    const ok = await add();
    if (!ok) toast("error", "That was not saved. Check your connection.", { label: "Try again", onClick: () => void save(message, action) });
    else toast("success", message, action ?? { label: "Undo", onClick: () => void drop() });
    return ok;
  }, [add, drop, toast]);

  const toggle = async () => {
    if (!user) return router.push(`/auth?mode=signin&next=${encodeURIComponent(`${next}?save=1`)}`);
    if (!item) return void (await save()) ;
    const before = item;
    if (!(await drop())) return toast("error", "Still on your list. Check your connection and try again.");
    toast("info", "Removed from your saved list.", { label: "Undo", onClick: () => void add(before).then((ok) => {
      if (ok && (before.stage !== "saved" || before.checkedDocs.length)) void send("PATCH", { opportunityId: id, stage: before.stage, checkedDocs: before.checkedDocs }, (l) => l.map((o) => (o.id === id ? { ...o, stage: before.stage, checkedDocs: before.checkedDocs } : o)));
    }) });
  };

  // Back from sign-in with ?save=1: finish what the visitor asked for.
  useEffect(() => {
    if (!user || resumed.has(id) || !location.pathname.startsWith(next)) return;
    const u = new URL(location.href);
    if (u.searchParams.get("save") !== "1") return;
    resumed.add(id);
    u.searchParams.delete("save");
    history.replaceState(history.state, "", u.pathname + u.search + u.hash);
    void save();
  }, [user, id, next, save]);

  return { user, loading, saved: !!item, toggle, save };
}

/** Bookmarks an opportunity. Saved items closing soon show up on the dashboard. `compact` is the icon-only card version. */
export default function SaveButton({ opportunityId, next, compact = false }: { opportunityId: string; next: string; compact?: boolean }) {
  const { loading, saved, toggle } = useSaveToggle(opportunityId, next);
  return (
    <button type="button" onClick={() => { if (!saved && !compact) confetti("saved"); void toggle(); }} disabled={loading} aria-pressed={saved} aria-label={compact ? (saved ? "Remove from saved" : "Save for later") : undefined}
      className={cn("press inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:border-brand-400 hover:text-brand-700 disabled:opacity-60", compact ? "w-11 shrink-0 bg-white" : "w-full", saved && "border-brand-400 text-brand-700")}>
      <Bookmark className={cn("h-4 w-4", saved && "settle fill-current")} aria-hidden="true" /> {!compact && (saved ? "Saved" : "Save for later")}
    </button>
  );
}
