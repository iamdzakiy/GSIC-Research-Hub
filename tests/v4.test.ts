import { describe, expect, it } from "vitest";
import { AWAY_DAYS, parseTour, readCookie, serializeTour, shouldShowTour, tourAllowedOn, TOUR_COOKIE, TOUR_VERSION } from "@/lib/tour";
import { checkEligibility, levelFromNim, summarize } from "@/lib/eligibility";
import { findDuplicate } from "@/lib/dedupe";
import { parseCsv, planImport } from "@/lib/csv-import";

const DAY = 86_400_000;

describe("tour", () => {
  const now = 1_800_000_000_000;
  const state = { v: TOUR_VERSION, completedAt: now, lastVisitAt: now };
  it("shows on a first visit, after time away and after a version bump only", () => {
    expect(shouldShowTour(null, now)).toBe(true);
    expect(shouldShowTour(state, now + DAY)).toBe(false);
    expect(shouldShowTour(state, now + AWAY_DAYS * DAY)).toBe(true);
    expect(shouldShowTour({ ...state, v: TOUR_VERSION - 1 }, now)).toBe(true);
  });
  it("never appears on deep links or the live quiz", () => {
    for (const p of ["/auth", "/events/sandbox-sesi-1", "/a/ABC", "/verify/x", "/admin"]) expect(tourAllowedOn(p)).toBe(false);
    expect(tourAllowedOn("/")).toBe(true);
  });
  it("round-trips through the cookie", () => {
    const set = serializeTour(state).split("; ")[0]!;
    expect(parseTour(readCookie(`a=1; ${set}`, TOUR_COOKIE))).toEqual(state);
    expect(parseTour("garbage")).toBeNull();
  });
});

describe("eligibility", () => {
  const listing = { levels: ["S1"], fieldsOfStudy: ["Informatics"], minGpa: 3 };
  it("says unknown rather than guessing", () => {
    const c = checkEligibility(listing, { level: "S1", major: "Biology" });
    expect(c.map((x) => x.verdict)).toEqual(["met", "unknown", "unknown"]);
    expect(summarize(c)).toBe("unknown");
  });
  it("flags a wrong level", () => expect(summarize(checkEligibility(listing, { level: "S2" }))).toBe("not_met"));
  it("reads the level from an ITB NIM", () => { expect(levelFromNim("13522001")).toBe("S1"); expect(levelFromNim("abc")).toBeNull(); });
});

describe("dedupe and CSV import", () => {
  const existing = [{ slug: "amgen-2027", title: "Amgen Scholars Program 2027", link: "https://www.amgen.com/apply/" }];
  it("matches the same link or title, not another year", () => {
    expect(findDuplicate({ title: "Program Amgen Scholars 2027" }, existing)?.slug).toBe("amgen-2027");
    expect(findDuplicate({ title: "Amgen Scholars Program 2028", link: "https://amgen.com/apply" }, existing)).toBeNull();
  });
  it("parses quoted cells", () => expect(parseCsv('a,b\n"x, ""y""","line1\nline2"')).toEqual([["a", "b"], ['x, "y"', "line1\nline2"]]));
  it("plans create, update, duplicate and error rows", () => {
    const csv = [
      "type,title,organizer,deadline,link,slug",
      "research,New Lab Call 2027,Lab,2027-01-01,,",
      "research,Amgen Scholars Program 2027,Amgen,2027-02-01,,amgen-2027",
      "research,Amgen Scholars Program 2027!,Amgen,2027-02-01,,other-slug",
      "nope,Bad,X,notadate,,",
    ].join("\n");
    expect(planImport(csv, existing).map((r) => r.action)).toEqual(["create", "update", "skip", "skip"]);
  });
});

import { matchesPath, QUESTIONS, scoreFit } from "@/lib/research-fit";

describe("research fit", () => {
  it("picks the most chosen path, earliest on a tie", () => {
    expect(scoreFit(["lab", "pkm", "pkm", "field"])).toBe("pkm");
    expect(scoreFit(["field", "lab", "field", "lab"])).toBe("field");
  });
  it("offers each path once per question", () => { for (const q of QUESTIONS) expect(new Set(q.options.map((o) => o.path)).size).toBe(4); });
  it("matches whole words from the start", () => { expect(matchesPath("lab", "Lab assistant call")).toBe(true); expect(matchesPath("lab", "Collaboration fund")).toBe(false); });
});

import { forYou, nextStep } from "@/lib/dashboard";

describe("dashboard", () => {
  const now = new Date("2026-12-22T00:00:00Z");
  const saved = { slug: "a", title: "A", deadline: "2026-12-25T00:00:00Z", type: "scholarship", requiredDocuments: ["CV", "Transcript"], checkedDocs: [], stage: "saved" };
  it("puts a saved item that closes soon first, unless it was submitted", () => {
    expect(nextStep({ saved: [saved], pendingPost: "X", profilePct: 10, now }).body).toContain("2 documents");
    expect(nextStep({ saved: [{ ...saved, stage: "submitted" }], pendingPost: null, profilePct: 10, now }).title).toBe("Finish your profile");
  });
  it("puts a waiting team request before everything but a close deadline", () => {
    const teamRequest = { id: "t1", title: "Need a modeler", count: 2 };
    expect(nextStep({ saved: [], pendingPost: "X", profilePct: 10, teamRequest, now }).href).toBe("/partners/t1#responses");
    expect(nextStep({ saved: [saved], pendingPost: null, profilePct: 10, teamRequest, now }).title).toContain("closes in");
  });
  it("offers an unfinished checklist, then the best match", () => {
    const later = { ...saved, deadline: "2027-02-25T00:00:00Z", checkedDocs: ["CV"] };
    expect(nextStep({ saved: [later], pendingPost: null, profilePct: 100, now }).title).toBe("1 document left for A");
    const match = { item: { slug: "m", title: "M", organizer: "O", type: "scholarship", deadline: "2027-01-01T00:00:00Z" }, why: null };
    expect(nextStep({ saved: [], pendingPost: null, profilePct: 100, match, now }).href).toBe("/opportunities/m");
  });
  it("drops items for another level and explains matches", () => {
    const base = { organizer: "o", type: "scholarship", deadline: "2027-01-01T00:00:00Z" };
    const out = forYou([{ ...base, slug: "s2", title: "S2 only", levels: ["S2"] }, { ...base, slug: "s1", title: "S1", levels: ["S1"] }], "scholarship", { nim: "13522001" }, now);
    expect(out.map((x) => x.item.slug)).toEqual(["s1"]);
    expect(out[0]!.why).toBe("Because open to S1");
  });
});

import { needsSources } from "@/lib/validation/blog";

describe("editorial check", () => {
  it("warns on figures without a source list", () => {
    expect(needsSources("<p>Naik 40 persen.</p>")).toBe(true);
    expect(needsSources("Naik 40% [1].\n\n## Sumber\n1. x")).toBe(false);
    expect(needsSources("<p>Tanpa angka.</p>")).toBe(false);
  });
});
