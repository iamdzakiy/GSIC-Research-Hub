// Sign-up draft kept on this device only. Passwords are never part of it, not even hashed:
// the type below has no password field, and `sanitize` drops everything it does not know.
export const SIGNUP_DRAFT_KEY = "gsic_signup_draft_v1";
export const DRAFT_TTL_MS = 14 * 24 * 60 * 60 * 1000;

export interface SignupValues { name: string; email: string; institution: string; nim: string; whatsapp: string }
export interface SignupDraft extends SignupValues { v: 2; savedAt: number }

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** Copies only the allowed fields, so a password (or anything else) can never slip into the stored value. */
export function sanitize(d: SignupValues, now = Date.now()): SignupDraft {
  const t = (v: unknown) => (typeof v === "string" ? v : "");
  return { v: 2, savedAt: now, name: t(d.name), email: t(d.email), institution: t(d.institution) || "ITB", nim: t(d.nim), whatsapp: t(d.whatsapp) };
}

export function loadDraft(store: Store, now = Date.now()): SignupDraft | null {
  try {
    const raw = store.getItem(SIGNUP_DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Partial<Omit<SignupDraft, "v">> & { v?: number; profile?: Partial<SignupValues> };
    if ((d.v !== 1 && d.v !== 2) || typeof d.savedAt !== "number" || now - d.savedAt > DRAFT_TTL_MS) { store.removeItem(SIGNUP_DRAFT_KEY); return null; }
    // Drafts from the older three-step form kept the NIM and phone under `profile`.
    return sanitize({ ...d.profile, ...d } as SignupValues, d.savedAt);
  } catch { return null; }
}

/** Returns false when the browser would not store it (private mode, full disk), so the form can warn before leaving. */
export function saveDraft(store: Store, d: SignupDraft): boolean {
  try { store.setItem(SIGNUP_DRAFT_KEY, JSON.stringify(d)); return true; } catch { return false; }
}
export function clearDraft(store: Store) { try { store.removeItem(SIGNUP_DRAFT_KEY); } catch { /* ignore */ } }

/** "just now", "5 minutes ago", "2 days ago". */
export function ago(savedAt: number, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - savedAt) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60); if (m < 60) return `${m} minute${m === 1 ? "" : "s"} ago`;
  const h = Math.round(m / 60); if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const d = Math.round(h / 24); return `${d} day${d === 1 ? "" : "s"} ago`;
}
