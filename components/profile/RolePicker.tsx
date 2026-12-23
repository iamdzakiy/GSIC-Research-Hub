"use client";
// The two separate role choices: how you work (hacker, hipster, hustler) and what you do in a research team. One of each, both optional.
import { Check } from "lucide-react";
import { RESEARCH_ROLES, WORK_STYLES, joinRoles, splitRoles } from "@/lib/profile-options";
import { cn } from "@/lib/cn";

const GROUPS = [
  { key: "style", title: "How you work", list: WORK_STYLES, cols: "sm:grid-cols-3" },
  { key: "research", title: "Your part in a research team", list: RESEARCH_ROLES, cols: "sm:grid-cols-2" },
] as const;

export default function RolePicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const picked = splitRoles(value);
  return (
    <div className="space-y-5">
      {GROUPS.map(({ key, title, list, cols }) => (
        <div key={key} role="group" aria-label={title}>
          <p className="text-sm font-medium text-ink">{title} <span className="font-normal text-ink-3">(pick one)</span></p>
          <div className={cn("mt-2 grid gap-2", cols)}>
            {list.map((r) => {
              const on = picked[key] === r.id;
              return (
                <button key={r.id} type="button" aria-pressed={on} onClick={() => onChange(joinRoles({ ...picked, [key]: on ? "" : r.id }))}
                  className={cn("press relative rounded-xl border p-3 pr-9 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600", on ? "border-brand-600 bg-brand-50" : "border-slate-300 bg-white hover:border-brand-600")}>
                  <span className="block text-sm font-semibold text-ink">{r.label}</span>
                  <span className="mt-0.5 block text-xs leading-5 text-ink-2">{r.hint}</span>
                  {on && <Check className="absolute right-3 top-3 h-4 w-4 text-brand-700" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
