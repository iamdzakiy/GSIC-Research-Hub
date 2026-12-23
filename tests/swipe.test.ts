import { describe, expect, it } from "vitest";
import { again, cardKey, decide, EMPTY_STATE, orderDeck, parseState, swiped, undo, type SwipeCard } from "../lib/swipe";

const now = new Date("2026-12-23T00:00:00Z");
const card = (kind: SwipeCard["kind"], id: string, days: number | null, over: Partial<SwipeCard> = {}): SwipeCard => ({
  kind, id, href: `/x/${id}`, title: id, org: "o", badge: "b", chips: [], body: "", foot: null, levels: [], fieldsOfStudy: [],
  deadline: days === null ? null : new Date(+now + days * 86_400_000).toISOString(), ...over,
});
const cards = [card("scholarship", "s1", 9), card("competition", "c1", 3), card("research", "r1", 5), card("competition", "c2", 20), card("team", "t1", 4), card("event", "e1", null)];
const ids = (x: { card: SwipeCard }[]) => x.map((y) => y.card.id);

describe("swipe deck", () => {
  it("puts the closest deadline first and mixes in teams and programs", () => {
    expect(ids(orderDeck(cards, "all", {}, now))).toEqual(["c1", "r1", "s1", "t1", "c2", "e1"]);
  });
  it("shows one kind when asked", () => {
    expect(ids(orderDeck(cards, "competition", {}, now))).toEqual(["c1", "c2"]);
    expect(ids(orderDeck(cards, "team", {}, now))).toEqual(["t1"]);
  });
  it("starts with what fits the profile and says why", () => {
    const first = orderDeck(cards, "all", { interests: ["scholarship"] }, now)[0]!;
    expect(first.card.id).toBe("s1");
    expect(first.why).toContain("you picked scholarship");
  });
  it("remembers a decision once, undoes it, and brings back only skipped cards", () => {
    let s = decide(decide(EMPTY_STATE, cards[0]!, true), cards[1]!, false);
    expect(decide(s, cards[0]!, true)).toBe(s);
    expect(again(s).seen).toEqual([cardKey(cards[0]!)]);
    s = undo(s, cardKey(cards[0]!));
    expect(s.picks).toEqual([]);
    expect(s.seen).toEqual([cardKey(cards[1]!)]);
  });
  it("ignores broken or unsafe stored data", () => {
    expect(parseState("{oops")).toEqual(EMPTY_STATE);
    expect(parseState(null)).toEqual(EMPTY_STATE);
    expect(parseState(JSON.stringify({ seen: [1, "a"], picks: [{ key: "k", id: "i", title: "t", href: "//evil.example", kind: "team" }] }))).toEqual({ seen: ["a"], picks: [] });
  });
  it("counts a long drag or a quick flick, not a nudge", () => {
    expect([swiped(95, 900), swiped(-50, 60), swiped(50, 400), swiped(10, 5)]).toEqual([true, true, false, false]);
  });
});
