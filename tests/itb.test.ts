import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { FACTS, PLACES } from "../lib/itb-facts";
import { HIMPUNAN, findHimpunan } from "../lib/himpunan";
import { GAP_MS, MAX_PER_SESSION, nudgeAllowedOn, nudgeDue, pickNudge, remember } from "../lib/nudges";

const mem = { seen: [], offUntil: 0 };
const ses = { shown: 0, closed: 0, lastAt: 0 };
const now = 10_000_000;
const item = (id: string, href: string) => ({ id, title: id, href, note: "" });

describe("ITB facts", () => {
  it("every fact has a source, a known place and its own id", () => {
    const places = new Set(PLACES.map((p) => p.id));
    expect(new Set(FACTS.map((f) => f.id)).size).toBe(FACTS.length);
    for (const f of FACTS) { expect(places.has(f.place)).toBe(true); expect(f.source.label).not.toBe(""); }
  });
  it("a claim labelled fakta never rests on the student handbook alone, except the ITB logo", () => {
    expect(FACTS.filter((f) => f.kind === "fakta" && !f.source.url).map((f) => f.id)).toEqual(["ganesha"]);
  });
});

describe("himpunan search", () => {
  it("finds by major, by jacket colour and by campus", () => {
    expect(findHimpunan(HIMPUNAN, { q: "informatika" }).map((h) => h.name)).toContain("HMIF ITB");
    expect(findHimpunan(HIMPUNAN, { q: "maroon" }).length + findHimpunan(HIMPUNAN, { q: "marun" }).length).toBeGreaterThan(0);
    expect(findHimpunan(HIMPUNAN, { campus: "Jatinangor" }).every((h) => h.campuses.includes("Jatinangor"))).toBe(true);
    expect(findHimpunan(HIMPUNAN, { q: "zzzz" })).toEqual([]);
  });
});

describe("corner card", () => {
  it("stays away from forms, tests and card decks", () => {
    for (const p of ["/auth/login", "/settings", "/swipe", "/dashboard/x", "/competitions/x"]) expect(nudgeAllowedOn(p)).toBe(false);
    for (const p of ["/", "/blog", "/scholarships"]) expect(nudgeAllowedOn(p)).toBe(true);
  });
  it("waits its turn, stops at the limit, after two closes, and when switched off", () => {
    expect(nudgeDue("/", mem, ses, now)).toBe(true);
    expect(nudgeDue("/", mem, { ...ses, lastAt: now - GAP_MS + 1 }, now)).toBe(false);
    expect(nudgeDue("/", mem, { ...ses, shown: MAX_PER_SESSION }, now)).toBe(false);
    expect(nudgeDue("/", mem, { ...ses, closed: 2 }, now)).toBe(false);
    expect(nudgeDue("/", { ...mem, offUntil: now + 1 }, ses, now)).toBe(false);
  });
  it("alternates facts with invitations and skips the open page and seen items", () => {
    const data = { post: [item("p1", "/blog/a"), item("p2", "/blog/b")], scholarship: [item("s1", "/opportunities/x")] };
    expect(pickNudge("/", mem, ses, data, () => 0)?.kind).toBe("fact");
    expect(pickNudge("/blog/a", mem, { ...ses, shown: 1 }, data, () => 0)?.id).toBe("p2");
    expect(pickNudge("/", remember(mem, "p1"), { ...ses, shown: 1 }, data, () => 0)?.kind).toBe("scholarship");
  });
});

describe("Jelajah ITB articles", () => {
  const dir = "docs/v4/blog"; const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
  it("internal blog links and pictures exist", () => {
    const text = files.map((f) => fs.readFileSync(`${dir}/${f}`, "utf8")); const slugs = new Set(text.map((t) => /^slug: (.+)$/m.exec(t)?.[1]));
    for (const t of text) {
      for (const m of t.matchAll(/\]\(\/blog\/(itb-[a-z0-9-]+)\)/g)) expect(slugs.has(m[1]), m[1]).toBe(true);
      for (const m of t.matchAll(/\/blog\/gsic\/[a-z0-9-]+\.svg/g)) expect(fs.existsSync(`public${m[0]}`), m[0]).toBe(true);
    }
  });
});
