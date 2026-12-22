"use client";
import { useAuth } from "@/components/AuthContext";
import { checkEligibility, levelFromNim, summarize, type EligibilityListing, type EligibilityProfile } from "@/lib/eligibility";
import type { UserProfile } from "@/lib/types";

export const profileForEligibility = (p: UserProfile): EligibilityProfile => ({
  institution: p.institution, faculty: p.faculty, major: p.major, level: levelFromNim(p.nim), gpa: null,
});

const LOOK = { met: ["You match", "bg-mint-100 text-mint-800"], not_met: ["Level or requirement differs", "bg-rose-50 text-rose-700"], unknown: ["Check eligibility", "bg-slate-100 text-slate-600"] } as const;

/** Shown only to signed-in users, and only when the listing states something checkable. */
export default function EligibilityChip({ listing }: { listing: EligibilityListing }) {
  const { userProfile } = useAuth();
  if (!userProfile) return null;
  const v = summarize(checkEligibility(listing, profileForEligibility(userProfile)));
  if (v === "open") return null;
  const [label, cls] = LOOK[v];
  return <span className={`rounded-md px-2 py-1 text-xs font-medium ${cls}`}>{label}</span>;
}
