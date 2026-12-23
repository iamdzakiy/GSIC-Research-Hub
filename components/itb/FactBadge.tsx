import { BadgeCheck, MessageCircleQuestion } from "lucide-react";
import type { Fact } from "@/lib/itb-facts";

/** Says whether a fact is sourced or campus folklore. Icon and word, never colour alone. */
export function FactBadge({ kind, dark = false }: { kind: Fact["kind"]; dark?: boolean }) {
  const fact = kind === "fakta";
  const Icon = fact ? BadgeCheck : MessageCircleQuestion;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${fact ? (dark ? "bg-mint text-navy" : "bg-mint-100 text-mint-900") : (dark ? "bg-cream text-navy" : "bg-cream text-navy")}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />{fact ? "Fakta" : "Kata orang"}
    </span>
  );
}

export function FactSource({ fact, className = "" }: { fact: Fact; className?: string }) {
  return (
    <p className={`text-xs ${className}`}>
      Sumber: {fact.source.url ? <a href={fact.source.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{fact.source.label}<span className="sr-only"> (tab baru)</span></a> : fact.source.label}
    </p>
  );
}
