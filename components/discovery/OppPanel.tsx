"use client";
// The personal and trust block on a detail page: eligibility, tracker, document checklist, verification and reports.
import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, CircleHelp, Flag, X } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { useSaved } from "@/lib/useSaved";
import { checkEligibility, type EligibilityListing } from "@/lib/eligibility";
import { profileForEligibility } from "@/components/discovery/EligibilityChip";
import { STAGES, uncheckedCount } from "@/lib/tracker";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

const MARK = { met: [Check, "text-success-700", "Met"], not_met: [X, "text-danger-700", "Not met"], unknown: [CircleHelp, "text-ink-3", "Unknown"] } as const;
const box = "rounded-xl border border-slate-200 bg-white p-5";

export interface OppPanelProps {
  id: string; slug: string; listing: EligibilityListing; requiredDocuments: string[];
  verifiedAt: string | null; sourceUrl: string | null;
}

export default function OppPanel({ id, slug, listing, requiredDocuments, verifiedAt, sourceUrl }: OppPanelProps) {
  const { userProfile } = useAuth();
  const { user, list, send } = useSaved();
  const { toast } = useToast();
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState("");
  const [sent, setSent] = useState(false);
  const saved = list.find((o) => o.id === id);
  const checks = userProfile ? checkEligibility(listing, profileForEligibility(userProfile)) : [];

  // Counted once per page load, for the admin's simple stats. No personal data is sent.
  useEffect(() => { fetch(`/api/opportunities/${slug}/track`, { method: "POST", body: JSON.stringify({ kind: "view" }), keepalive: true }).catch(() => undefined); }, [slug]);

  const patch = async (body: { stage?: string; checkedDocs?: string[] }) => {
    const ok = await send("PATCH", { opportunityId: id, ...body }, (l) => l.map((o) => (o.id === id ? { ...o, ...body } : o)));
    if (!ok) toast("error", "That change was not saved. Try again.");
  };
  const report = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch(`/api/opportunities/${slug}/report`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reason }) }).catch(() => null);
    if (r?.ok) setSent(true); else toast("error", "The report was not sent. Try again later.");
  };

  return (
    <div className="space-y-4">
      {checks.length > 0 && (
        <div className={box}>
          <h2 className="text-sm font-semibold text-ink">Am I eligible?</h2>
          <ul className="mt-3 space-y-2.5">
            {checks.map((c) => {
              const [Icon, cls, word] = MARK[c.verdict];
              return (
                <li key={c.label} className="flex gap-2 text-sm">
                  <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", cls)} aria-hidden="true" />
                  <span><span className="block font-medium text-ink">{c.label} <span className={cn("text-xs", cls)}>({word})</span></span><span className="block text-xs text-ink-3">{c.reason}</span></span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-ink-3">A guide from your profile, not a decision. The organizer's rules win.</p>
        </div>
      )}
      {user && !userProfile?.nim && <p className="px-1 text-xs text-ink-3"><Link href="/settings#profile" className="font-semibold text-brand-700 underline">Add your NIM</Link> to check your study level.</p>}

      {saved && (
        <div className={box}>
          <h2 className="text-sm font-semibold text-ink">Your application</h2>
          <div className="mt-3 grid grid-cols-4 gap-1" role="group" aria-label="Application stage">
            {STAGES.map(([s, label]) => (
              <button key={s} type="button" aria-pressed={saved.stage === s} onClick={() => patch({ stage: s })}
                className={cn("press rounded-md border px-1 py-2 text-[11px] font-semibold", saved.stage === s ? "border-brand-600 bg-brand-600 text-white" : "border-slate-200 text-ink-2")}>{label}</button>
            ))}
          </div>
          {requiredDocuments.length > 0 && (
            <>
              <p className="mt-4 text-xs font-semibold text-ink-2" aria-live="polite">Documents: {uncheckedCount(requiredDocuments, saved.checkedDocs)} still unchecked</p>
              <ul className="mt-2 space-y-1.5">
                {requiredDocuments.map((d) => {
                  const on = saved.checkedDocs.includes(d);
                  return (
                    <li key={d}><label className="flex cursor-pointer items-start gap-2 text-sm text-ink-2">
                      <input type="checkbox" checked={on} onChange={() => patch({ checkedDocs: on ? saved.checkedDocs.filter((x) => x !== d) : [...saved.checkedDocs, d] })} className="mt-1 accent-brand-600" />
                      <span className={on ? "line-through opacity-60" : ""}>{d}</span>
                    </label></li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      )}

      <div className="px-1 text-xs leading-5 text-ink-3">
        {verifiedAt ? <p><span className="font-semibold text-success-700">Verified</span> on {new Date(verifiedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" })}</p> : <p>Not yet verified by GSIC.</p>}
        {sourceUrl && <p><a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">Source</a></p>}
        {sent ? <p role="status" className="mt-2 font-semibold text-ink-2">Thank you. An admin will check this listing.</p> : reporting ? (
          <form onSubmit={report} className="mt-2 space-y-2">
            <label className="block font-semibold text-ink-2" htmlFor="report-reason">What is wrong?</label>
            <select id="report-reason" required value={reason} onChange={(e) => setReason(e.target.value)} className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm">
              <option value="">Choose one</option>
              <option value="dead_link">The link is dead</option>
              <option value="closed">It is already closed</option>
              <option value="wrong_info">Some information is wrong</option>
            </select>
            <button type="submit" className="press h-9 w-full rounded-lg border border-slate-300 bg-white font-semibold text-ink">Send report</button>
          </form>
        ) : <button type="button" onClick={() => setReporting(true)} className="mt-2 inline-flex items-center gap-1 underline"><Flag className="h-3 w-3" aria-hidden="true" />Report a dead link or closed listing</button>}
      </div>
    </div>
  );
}
