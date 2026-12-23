// The swipe deck: which cards are left, in which order, and what the visitor decided. Pure, so it can be tested.
import { forYou, type ForYouProfile } from "@/lib/dashboard";

export type SwipeKind = "scholarship" | "competition" | "research" | "career" | "team" | "event";
export type Deck = "all" | SwipeKind;
export const DECKS: Deck[] = ["all", "scholarship", "competition", "research", "career", "team", "event"];
export const isDeck = (v: unknown): v is Deck => DECKS.includes(v as Deck);

export interface SwipeCard {
  kind: SwipeKind; id: string; href: string; title: string; org: string; badge: string; chips: string[]; body: string;
  /** ISO date, or null when there is none to count down to. */
  deadline: string | null; foot: string | null; levels: string[]; fieldsOfStudy: string[];
}
export interface Pick { key: string; kind: SwipeKind; id: string; title: string; href: string; synced: boolean }
export interface SwipeState { seen: string[]; picks: Pick[] }

export const EMPTY_STATE: SwipeState = { seen: [], picks: [] };
export const cardKey = (c: { kind: SwipeKind; id: string }) => `${c.kind}:${c.id}`;
export const isOpportunity = (k: SwipeKind) => k !== "team" && k !== "event";

/** Opportunities that suit the profile first (closest deadline when there is none), with a team or event after every third one. */
export function orderDeck(cards: SwipeCard[], deck: Deck, profile: ForYouProfile, now = new Date()): { card: SwipeCard; why: string | null }[] {
  const opps = cards.filter((c) => isOpportunity(c.kind) && c.deadline);
  const ranked = (["scholarship", "competition", "research", "career"] as const)
    .flatMap((k) => forYou(opps.map((c) => ({ card: c, slug: c.id, title: c.title, organizer: c.org, type: c.kind, deadline: c.deadline!, levels: c.levels, fieldsOfStudy: c.fieldsOfStudy })), k, profile, now))
    .map(({ item, why }) => ({ card: item.card, why }));
  const rest = cards.filter((c) => !isOpportunity(c.kind)).map((card) => ({ card, why: null }));
  if (deck !== "all") return [...ranked, ...rest].filter((x) => x.card.kind === deck);
  ranked.sort((a, b) => Number(!!b.why) - Number(!!a.why) || +new Date(a.card.deadline!) - +new Date(b.card.deadline!));
  const out: { card: SwipeCard; why: string | null }[] = [];
  ranked.forEach((x, i) => { out.push(x); if (i % 3 === 2 && rest.length) out.push(rest.shift()!); });
  return [...out, ...rest];
}

export function decide(s: SwipeState, c: SwipeCard, keep: boolean): SwipeState {
  const key = cardKey(c);
  if (s.seen.includes(key)) return s;
  return {
    seen: [...s.seen, key].slice(-500),
    picks: keep ? [{ key, kind: c.kind, id: c.id, title: c.title, href: c.href, synced: false }, ...s.picks.filter((p) => p.key !== key)].slice(0, 100) : s.picks,
  };
}

export const undo = (s: SwipeState, key: string): SwipeState => ({ seen: s.seen.filter((k) => k !== key), picks: s.picks.filter((p) => p.key !== key) });
/** Skipped cards come back; kept ones stay out of the deck. */
export const again = (s: SwipeState): SwipeState => ({ ...s, seen: s.picks.map((p) => p.key) });

/** Reads what this browser stored. Anything unexpected is dropped, never thrown. */
export function parseState(raw: string | null): SwipeState {
  try {
    const v = JSON.parse(raw ?? "null") as Partial<SwipeState> | null;
    if (!v || !Array.isArray(v.seen) || !Array.isArray(v.picks)) return EMPTY_STATE;
    return {
      seen: v.seen.filter((k): k is string => typeof k === "string"),
      picks: v.picks.filter((p) => !!p && typeof p.key === "string" && typeof p.id === "string" && typeof p.title === "string" && typeof p.href === "string" && p.href.startsWith("/") && !p.href.startsWith("//") && isDeck(p.kind)),
    };
  } catch { return EMPTY_STATE; }
}

/** How far or how fast a drag has to go before it counts. */
export const swiped = (dx: number, ms: number): boolean => Math.abs(dx) > 90 || (Math.abs(dx) > 40 && Math.abs(dx) / Math.max(ms, 1) > 0.5);
