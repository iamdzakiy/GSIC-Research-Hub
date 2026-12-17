import { describe, expect, it } from "vitest";
import { journeySteps, profileProgress } from "@/lib/journey";

describe("profileProgress", () => {
  it("is 0% for an empty profile and lists everything as missing", () => {
    const r = profileProgress({});
    expect(r.pct).toBe(0);
    expect(r.missing).toHaveLength(r.items.length);
  });
  it("counts filled fields and ignores blank strings", () => {
    const r = profileProgress({ faculty: "STEI", major: "Informatika", nim: "  ", linkedinUrl: "https://linkedin.com/in/x", interests: ["ai"] });
    expect(r.items.find((i) => i.key === "major")?.done).toBe(true);
    expect(r.items.find((i) => i.key === "nim")?.done).toBe(false);
    expect(r.items.find((i) => i.key === "interests")?.done).toBe(true);
    expect(r.pct).toBe(Math.round((3 / r.items.length) * 100));
  });
});

describe("journeySteps", () => {
  it("always starts with the account step done", () => {
    expect(journeySteps({ profilePct: 0, groupJoined: false, savedCount: 0, eventCount: 0 })[0]!.done).toBe(true);
  });
  it("marks steps done from what the visitor has actually done", () => {
    const s = journeySteps({ profilePct: 100, groupJoined: true, savedCount: 2, eventCount: 1 });
    expect(s.every((x) => x.done)).toBe(true);
  });
  it("leaves the first undone step as the next one", () => {
    const s = journeySteps({ profilePct: 60, groupJoined: false, savedCount: 0, eventCount: 0 });
    expect(s.findIndex((x) => !x.done)).toBe(1);
  });
});
