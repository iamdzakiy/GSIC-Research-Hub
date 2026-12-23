"use client";

import { useState } from "react";
import { confetti } from "@/lib/confetti";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { useSaved, type SavedItem } from "@/lib/useSaved";
import { cn } from "@/lib/cn";

/** Bookmarks an opportunity. Saved items closing soon show up on the dashboard. `compact` is the icon-only card version. */
export default function SaveButton({ opportunityId, next, compact = false }: { opportunityId: string; next: string; compact?: boolean }) {
  const { user, loading, list, send } = useSaved();
  const router = useRouter();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const saved = list.some((o) => o.id === opportunityId);

  async function toggle() {
    if (!user) return router.push(`/auth?mode=signin&next=${encodeURIComponent(next)}`);
    setBusy(true);
    const want = !saved;
    const stub: SavedItem = { id: opportunityId, slug: "", title: "", organizer: "", deadline: "", type: "", requiredDocuments: [], stage: "saved", checkedDocs: [] };
    const ok = await send(want ? "POST" : "DELETE", { opportunityId }, (l) => (want ? [...l, stub] : l.filter((o) => o.id !== opportunityId)));
    if (!ok) toast("error", "Could not update your saved list.");
    else if (want && !compact) confetti("saved");
    else if (!want) toast("info", "Removed from your saved list.");
    setBusy(false);
  }

  return (
    <button type="button" onClick={toggle} disabled={busy || loading} aria-pressed={saved} aria-label={compact ? (saved ? "Remove from saved" : "Save for later") : undefined}
      className={cn("press inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:border-brand-400 hover:text-brand-700 disabled:opacity-60", compact ? "w-10 shrink-0 bg-white" : "w-full", saved && "border-brand-400 text-brand-700")}>
      <Bookmark className={cn("h-4 w-4", saved && "settle fill-current")} aria-hidden="true" /> {!compact && (saved ? "Saved" : "Save for later")}
    </button>
  );
}
