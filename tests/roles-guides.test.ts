import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { joinRoles, rolesLabel, splitRoles, validRoles } from "@/lib/profile-options";
import { scoreMatch, type Candidate } from "@/lib/matchmaking";
import { GUIDES, JOURNEY } from "@/lib/guides";

describe("two separate roles", () => {
  it("keeps one of each kind, and changing one leaves the other", () => {
    const both = joinRoles({ style: "hacker", research: "methodology-analyst" });
    expect(both).toBe("hacker,methodology-analyst");
    expect(joinRoles({ ...splitRoles(both), style: "hustler" })).toBe("hustler,methodology-analyst");
    expect(joinRoles({ ...splitRoles(both), style: "" })).toBe("methodology-analyst");
    expect(rolesLabel(both)).toBe("Hacker + Methodology / Data Analyst");
  });
  it("still accepts older profiles with a single role", () => {
    expect(validRoles("research-lead")).toBe(true);
    expect(splitRoles("research-lead")).toEqual({ style: "", research: "research-lead" });
    expect(rolesLabel(null)).toBe("");
  });
  it("refuses two of the same kind and unknown ids", () => {
    for (const v of ["hacker,hipster", "research-lead,finance-pm", "wizard", "hacker,wizard", "hacker,hacker"]) expect(validRoles(v)).toBe(false);
  });
  it("matches people whose roles add something", () => {
    const c = (preferredRole: string | null): Candidate => ({ key: "", name: "", preferredRole, pkmRole: null, interests: [], fields: [], major: "", faculty: "", institution: "", linkedinUrl: null, skills: [], source: "hub" });
    expect(scoreMatch(c("hacker,research-lead"), c("hacker,research-lead")).score).toBe(0);
    expect(scoreMatch(c("hacker"), c("hacker,finance-pm")).reason).toContain("Finance / Project Management");
    expect(scoreMatch(c(null), c("hacker")).score).toBe(0);
  });
});

describe("page guides", () => {
  it("only link to pages that exist and only name real guides", () => {
    for (const g of Object.values(GUIDES)) expect(existsSync(`app/(portal)${g.href.split("?")[0]}/page.tsx`), g.href).toBe(true);
    for (const s of JOURNEY) expect(GUIDES[s.guide]).toBeDefined();
  });
});
