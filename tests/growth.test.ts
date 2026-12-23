import { ADMIN_GROUPS, hashToTab, tabToHash } from "@/components/admin/AdminNav";
import { describe, expect, it } from "vitest";
import { cleanUrl } from "@/lib/clean-url";
import { digestText, pickOpportunities } from "@/lib/digest";
import { storyHtml, storySchema } from "@/lib/validation/story";

const now = new Date("2026-12-23T00:00:00Z");
const opp = (slug: string, type: string, days: number) => ({ slug, type, title: slug, organizer: "Org", deadline: new Date(now.getTime() + days * 86_400_000) });

describe("weekly digest", () => {
  it("skips what closes within two days and mixes types", () => {
    const picked = pickOpportunities([opp("late", "research", 1), opp("a", "scholarship", 3), opp("b", "scholarship", 4), opp("c", "competition", 9), opp("d", "research", 20)], now);
    expect(picked.map((o) => o.slug)).toEqual(["a", "c", "d"]);
  });
  it("fills up with the same type when there is nothing else", () => {
    expect(pickOpportunities([opp("a", "research", 3), opp("b", "research", 4)], now).map((o) => o.slug)).toEqual(["a", "b"]);
  });
  it("links every item", () => {
    const text = digestText([opp("a", "scholarship", 3)], { slug: "p", title: "Post" }, new URL("https://hub.example"));
    expect(text).toContain("https://hub.example/opportunities/a");
    expect(text).toContain("https://hub.example/blog/p");
  });
});

describe("student stories", () => {
  const story = { program: "PKM 2026", name: "Ayu", story: "x".repeat(80), prep: "y".repeat(40), tips: "<script>alert(1)</script>", consent: true as const };
  it("needs consent", () => {
    expect(storySchema.safeParse({ ...story, consent: false }).success).toBe(false);
    expect(storySchema.safeParse(story).success).toBe(true);
  });
  it("escapes what people type", () => {
    expect(storyHtml(story)).not.toContain("<script>");
  });
});

describe("analytics urls", () => {
  it("drops queries and masks codes", () => {
    expect(cleanUrl("https://h.example/auth?email=a@b.c#x")).toBe("https://h.example/auth");
    expect(cleanUrl("https://h.example/verify/ABC123")).toBe("https://h.example/verify/[code]");
  });
});

describe("admin screens in the URL", () => {
  it("round-trips every screen through its hash", () => {
    for (const g of ADMIN_GROUPS) for (const [id] of g.tabs) expect(hashToTab(tabToHash(id))).toBe(id);
    expect(hashToTab("#nope")).toBeNull();
    expect(hashToTab("")).toBeNull();
  });
});
