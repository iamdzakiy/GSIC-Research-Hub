"use client";
import { useCallback, useState } from "react";
import { apiFetch } from "@/lib/apiFetch";
import { useToast } from "@/components/ui/Toast";
import { readJson } from "@/components/admin/ui";

export type OppAction = "publish" | "verify" | "archive" | "extend" | "resolve";
const DONE: Record<OppAction, string> = { publish: "published", verify: "marked as checked", archive: "archived", extend: "moved to the new date", resolve: "closed" };

/** Bulk and single actions on listings and reports, each with Undo. */
export function useOppActions(onDone: () => void | Promise<void>) {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const act = useCallback(async (action: OppAction, ids: string[], opts: { deadline?: string; name?: string } = {}) => {
    if (!ids.length) return false;
    setBusy(true);
    try {
      const patch = (b: unknown) => apiFetch("/api/admin/inbox", { method: "PATCH", body: JSON.stringify(b) });
      const r = await readJson<{ done: number; skipped: number; before?: unknown[] }>(await patch({ action, ids, ...(opts.deadline ? { deadline: opts.deadline } : {}) }));
      if (r.skipped && !r.done) { toast("error", "Not published. Set the real deadline first."); return false; }
      const what = r.done === 1 && opts.name ? `"${opts.name}"` : `${r.done} ${r.done === 1 ? "item" : "items"}`;
      toast("success", `${what} ${DONE[action]}.${r.skipped ? ` ${r.skipped} held back, the deadline is missing.` : ""}`, {
        label: "Undo",
        onClick: () => void (async () => {
          try { await readJson(await patch(action === "resolve" ? { action: "reopen", ids } : { action: "restore", rows: r.before })); toast("info", "Undone."); await onDone(); } catch (e) { toast("error", e instanceof Error ? e.message : "Could not undo."); }
        })(),
      });
      await onDone();
      return true;
    } catch (e) { toast("error", e instanceof Error ? e.message : "Could not save."); return false; } finally { setBusy(false); }
  }, [onDone, toast]);
  return { act, busy };
}
