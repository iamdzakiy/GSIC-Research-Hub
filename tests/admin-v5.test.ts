import { describe, expect, it } from "vitest";
import { ADMIN_FILTERS, countPerWeek, filterWhere, isAdminFilter, weekEnds } from "@/lib/admin-opportunities";
import { changedPatch, splitValid } from "@/lib/hooks/useAutosave";
import { profileUpdateSchema } from "@/lib/validation/profile";

const now = new Date("2026-12-23T00:00:00Z");

describe("admin opportunity filters", () => {
  it("never mixes archived rows into the working lists", () => {
    for (const [k] of ADMIN_FILTERS.filter(([k]) => !["all", "archived"].includes(k))) expect(JSON.stringify(filterWhere(k, now))).toContain('"not":"archived"');
    expect(isAdminFilter("nope")).toBe(false);
  });
  it("counts rows into eight weeks that end now", () => {
    const w = weekEnds(now);
    expect(w).toHaveLength(8);
    expect(+w[7]!.to).toBe(+now);
    expect(countPerWeek([new Date("2026-12-22T00:00:00Z"), new Date("2026-12-10T00:00:00Z"), new Date("2020-01-01")], w)).toEqual([0, 0, 0, 0, 0, 0, 1, 1]);
  });
});

describe("settings autosave", () => {
  it("sends only what changed, and keeps faculty with major", () => {
    const a = { faculty: "STEI", major: "IF", bio: "" };
    expect(changedPatch(a, { ...a, bio: "hi" })).toEqual({ bio: "hi" });
    expect(changedPatch(a, { ...a, major: "EL" }, [["faculty", "major"]])).toEqual({ faculty: "STEI", major: "EL" });
  });
  it("saves the good fields and holds back the wrong one", () => {
    const r = splitValid<Record<string, unknown>>(profileUpdateSchema, { bio: "Hello", githubUrl: "not a link at all" });
    expect(r.ok).toEqual({ bio: "Hello" });
    expect(r.errors.githubUrl).toBeTruthy();
  });
});
