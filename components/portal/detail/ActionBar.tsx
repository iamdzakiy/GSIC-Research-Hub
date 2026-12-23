"use client";
// The phone action bar on a detail page: save, be reminded, apply. It takes the place of the tab bar, so the three things to do here are always one tap away.
import { useRouter } from "next/navigation";
import { Bell, Bookmark, ExternalLink } from "lucide-react";
import TrackedLink from "@/components/discovery/TrackedLink";
import { useSaveToggle } from "@/components/portal/detail/SaveButton";
import { cn } from "@/lib/cn";

const side = "press flex h-12 w-[4.5rem] flex-col items-center justify-center gap-0.5 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-700 disabled:opacity-60";

export default function ActionBar({ id, slug, next, link, applyLabel, unavailable }: {
  id: string; slug: string; next: string; link: string | null; applyLabel: string; unavailable: string | null;
}) {
  const { user, loading, saved, toggle, save } = useSaveToggle(id, next);
  const router = useRouter();
  const ics = `/api/opportunities/${slug}/ics`;
  const remind = () => {
    if (!user) return router.push(`/auth?mode=signin&next=${encodeURIComponent(`${next}?save=1`)}`);
    void save("Reminder on: email 7 days and 1 day before it closes.", { label: "Add to calendar", href: ics });
  };
  return (
    <div role="group" aria-label="Actions" className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-slate-200 bg-white px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] md:hidden">
      <button type="button" disabled={loading} aria-pressed={saved} onClick={() => void toggle()} className={cn(side, saved && "border-brand-600 bg-brand-50 text-brand-700")}>
        <Bookmark className={cn("h-4 w-4", saved && "settle fill-current")} aria-hidden="true" />{saved ? "Saved" : "Save"}
      </button>
      <button type="button" disabled={loading} onClick={remind} className={side}><Bell className={cn("h-4 w-4", saved && "fill-current text-brand-700")} aria-hidden="true" />Remind me</button>
      {link && !unavailable ? (
        <TrackedLink slug={slug} href={link} target="_blank" rel="noopener noreferrer" className="press inline-flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-600 px-3 text-sm font-semibold text-white hover:bg-brand-700">
          <span className="truncate">{applyLabel}</span> <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
        </TrackedLink>
      ) : <span className="inline-flex h-12 min-w-0 flex-1 items-center justify-center rounded-lg bg-slate-100 px-3 text-center text-sm font-medium text-slate-600">{unavailable ?? "Link not available yet"}</span>}
    </div>
  );
}
