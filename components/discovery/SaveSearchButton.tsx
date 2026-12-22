"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BellPlus } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { apiFetch, extractError } from "@/lib/apiFetch";

/** Keeps the current filters. The daily job e-mails new matches. Hidden until there is a filter to keep. */
export default function SaveSearchButton() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const query = params.toString();
  const parts = [...params.entries()].filter(([k]) => k !== "page" && k !== "sort").map(([, v]) => v);
  if (!parts.length) return null;

  const save = async () => {
    if (!user) return router.push(`/auth?mode=signin&next=${encodeURIComponent(`/opportunities?${query}`)}`);
    setBusy(true);
    const res = await apiFetch("/api/saved-searches", { method: "POST", body: JSON.stringify({ label: parts.join(", ").replace(/_/g, " ").slice(0, 80), query }) }).catch(() => null);
    if (res?.ok) toast("success", "Saved. We will e-mail you when something new matches.");
    else toast("error", res ? await extractError(res) : "Not saved. Try again.");
    setBusy(false);
  };
  return (
    <button type="button" onClick={save} disabled={busy} className="press mt-3 inline-flex h-9 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-ink-2 hover:border-brand-400 disabled:opacity-60">
      <BellPlus className="h-4 w-4" aria-hidden="true" />Tell me about new matches
    </button>
  );
}
