// The visitor's path through the Hub, computed from what we already know. Pure, so it is easy to test.
import type { UserProfile } from "@/lib/types";
import { GSIC_HUB_GROUP_URL } from "@/lib/community";

export const GROUP_FLAG = "gsic_group_joined";

export interface ProfileItem { key: string; label: string; done: boolean; href: string }

export function profileProgress(p: Partial<UserProfile> | null | undefined): { pct: number; items: ProfileItem[]; missing: ProfileItem[] } {
  const has = (v: unknown) => (typeof v === "string" ? v.trim().length > 0 : !!v);
  const items: ProfileItem[] = [
    { key: "major", label: "Faculty and major", done: has(p?.faculty) && has(p?.major), href: "/settings#profile" },
    { key: "nim", label: "NIM", done: has(p?.nim), href: "/settings#profile" },
    { key: "linkedin", label: "LinkedIn", done: has(p?.linkedinUrl), href: "/settings#profile" },
    { key: "whatsapp", label: "WhatsApp", done: has(p?.whatsapp), href: "/settings#profile" },
    { key: "line", label: "LINE ID", done: has(p?.lineId), href: "/settings#profile" },
    { key: "photo", label: "Profile photo", done: has(p?.avatarUrl), href: "/settings#photo" },
    { key: "role", label: "Preferred role", done: has(p?.preferredRole), href: "/settings#hub" },
    { key: "interests", label: "Interests", done: (p?.interests?.length ?? 0) > 0, href: "/settings#hub" },
  ];
  const done = items.filter((i) => i.done).length;
  return { pct: Math.round((done / items.length) * 100), items, missing: items.filter((i) => !i.done) };
}

export interface JourneyStep { key: string; title: string; hint: string; done: boolean; href: string; cta: string; external?: boolean }

export function journeySteps(i: { profilePct: number; groupJoined: boolean; savedCount: number; eventCount: number }): JourneyStep[] {
  return [
    { key: "account", title: "Create your account", hint: "Done. Welcome aboard.", done: true, href: "/dashboard", cta: "Open dashboard" },
    { key: "profile", title: "Complete your profile", hint: i.profilePct >= 100 ? "Looking great." : `${i.profilePct}% done. A full profile gets you better matches and a faster event sign-up.`, done: i.profilePct >= 100, href: "/settings#profile", cta: "Finish profile" },
    { key: "group", title: "Join the GSIC Hub group", hint: "Fresh openings, event reminders and quick answers land here first.", done: i.groupJoined, href: GSIC_HUB_GROUP_URL, cta: "Join the group", external: true },
    { key: "explore", title: "Save an opportunity", hint: i.savedCount > 0 ? `You saved ${i.savedCount}. Nice.` : "Scholarships, competitions and grants. Tap save on anything that looks good.", done: i.savedCount > 0, href: "/opportunities", cta: "Browse opportunities" },
    { key: "event", title: "Join a GSIC event", hint: i.eventCount > 0 ? "You are in. See you there." : "Sandbox and PKM Bootcamp are free. Sign up takes about two minutes.", done: i.eventCount > 0, href: "/events", cta: "See events" },
  ];
}
