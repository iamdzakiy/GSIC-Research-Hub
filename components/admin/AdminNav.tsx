"use client";
import { cn } from "@/lib/cn";

/** Every admin screen, grouped by the job it does. The id is also the URL hash without "tab", so a screen can be bookmarked. */
export const ADMIN_GROUPS = [
  { label: "Start", tabs: [["tabToday", "Today"], ["tabGrowth", "Goals & digest"]] },
  { label: "Opportunities", tabs: [["tabOpps", "Opportunities"], ["tabInbox", "Inbox"]] },
  { label: "Events", tabs: [["tabEvents", "Events"], ["tabSpeakers", "Speakers"], ["tabTests", "Tests"], ["tabResults", "Results"]] },
  { label: "Content", tabs: [["tabBlog", "Blog"], ["tabGallery", "Gallery"], ["tabDocs", "Documents"], ["tabLinks", "Links"]] },
  { label: "People & system", tabs: [["tabUsers", "Users"], ["tabSync", "Data Sync"]] },
] as const;

export const tabToHash = (id: string) => `#${id.slice(3).toLowerCase()}`;
export function hashToTab(hash: string): string | null {
  for (const g of ADMIN_GROUPS) for (const [id] of g.tabs) if (tabToHash(id) === hash.toLowerCase()) return id;
  return null;
}

export default function AdminNav({ active, onSelect, badges }: { active: string; onSelect: (id: string) => void; badges: Record<string, number> }) {
  return (
    <>
      <label className="mb-6 block lg:hidden">
        <span className="mb-1 block text-xs font-semibold text-slate-600">Admin screen</span>
        <select value={active} onChange={(e) => onSelect(e.target.value)} className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base font-medium text-slate-900">
          {ADMIN_GROUPS.map((g) => (
            <optgroup key={g.label} label={g.label}>
              {g.tabs.map(([id, label]) => <option key={id} value={id}>{label}{badges[id] ? ` (${badges[id]})` : ""}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      <nav aria-label="Admin" className="hidden lg:block">
        <div className="sticky top-24 space-y-5">
          {ADMIN_GROUPS.map((g) => (
            <div key={g.label}>
              <p className="px-3 text-xs font-semibold text-slate-500">{g.label}</p>
              <ul className="mt-1 space-y-0.5">
                {g.tabs.map(([id, label]) => (
                  <li key={id}>
                    <button type="button" aria-current={active === id ? "page" : undefined} onClick={() => onSelect(id)}
                      className={cn("flex min-h-10 w-full items-center justify-between rounded-lg px-3 text-left text-sm transition-colors duration-150", active === id ? "bg-brand-50 font-semibold text-brand-800" : "text-slate-700 hover:bg-slate-100")}>
                      {label}
                      {badges[id] ? <span className="rounded-full bg-brand-700 px-2 py-0.5 text-xs font-semibold tabular-nums text-white"><span className="sr-only">Needs attention: </span>{badges[id]}</span> : null}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>
    </>
  );
}
