// The small corner card: an ITB fact, then something worth opening (an article, a scholarship, a competition, a program), taking turns.
// It never blocks the page, takes focus or covers a form. Pure rules here so they can be tested; the card lives in components/nudge.
import { FACTS } from "@/lib/itb-facts";

export type NudgeKind = "fact" | "post" | "scholarship" | "competition" | "event" | "himpunan";
export interface NudgeItem { id: string; title: string; href: string; note: string }
export type NudgeData = Partial<Record<"post" | "scholarship" | "competition" | "event", NudgeItem[]>>;
export type Nudge = { kind: "fact"; id: string; factId: string } | ({ kind: Exclude<NudgeKind, "fact"> } & NudgeItem);

export const FIRST_AFTER_MS = 12_000;
export const GAP_MS = 60_000;
export const MAX_PER_SESSION = 4;
export const OFF_DAYS = 30;
/** Close this many in one visit and the rest of the visit stays quiet. */
export const CLOSES_BEFORE_QUIET = 2;

export interface NudgeMemory { seen: string[]; offUntil: number }
export interface NudgeSession { shown: number; closed: number; lastAt: number }

// Forms, card decks, live tests and pages with their own bottom bar.
const QUIET = [/^\/(auth|settings|swipe|verify|unsubscribed|rapor|itb|panduan|dashboard|teams)(\/|$)/, /^\/(opportunities|competitions|events|partners|u)\/.+/, /^\/cerita\/.+/, /^\/pkm\/.+/];
export const nudgeAllowedOn = (path: string): boolean => !QUIET.some((r) => r.test(path));
/** Inside an article the card waits until most of it has been read. */
export const waitsForReading = (path: string): boolean => /^\/blog\/.+/.test(path);

export function nudgeDue(path: string, mem: NudgeMemory, ses: NudgeSession, now = Date.now()): boolean {
  return nudgeAllowedOn(path) && now >= mem.offUntil && ses.shown < MAX_PER_SESSION && ses.closed < CLOSES_BEFORE_QUIET && now - ses.lastAt >= GAP_MS;
}

const TURNS: Exclude<NudgeKind, "fact">[] = ["post", "scholarship", "event", "competition", "himpunan"];
/** Facts and invitations alternate. Skips what was already seen and whatever the visitor is looking at now. */
export function pickNudge(path: string, mem: NudgeMemory, ses: NudgeSession, data: NudgeData, pick: (n: number) => number = (n) => Math.floor(Math.random() * n)): Nudge | null {
  const fact = (): Nudge | null => {
    const fresh = FACTS.filter((f) => !mem.seen.includes(`fact:${f.id}`));
    const pool = fresh.length ? fresh : FACTS;
    const f = pool[pick(pool.length)];
    return f ? { kind: "fact", id: `fact:${f.id}`, factId: f.id } : null;
  };
  if (ses.shown % 2 === 0) return fact();
  const start = mem.seen.filter((s) => !s.startsWith("fact:")).length;
  for (let i = 0; i < TURNS.length; i++) {
    const kind = TURNS[(start + i) % TURNS.length]!;
    const items = kind === "himpunan" ? [{ id: "himpunan", title: "Jaket himpunan warna itu punya siapa?", href: "/himpunan", note: "Cari dari jurusan atau warnanya" }] : data[kind] ?? [];
    const hit = items.find((x) => !mem.seen.includes(x.id) && x.href.split("?")[0] !== path);
    if (hit) return { kind, ...hit };
  }
  return fact();
}

export const remember = (mem: NudgeMemory, id: string): NudgeMemory => ({ ...mem, seen: [...mem.seen.filter((x) => x !== id), id].slice(-60) });
