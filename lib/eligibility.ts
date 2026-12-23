// "Am I eligible?" from profile fields. Every requirement is met, not met or unknown, with the reason.
export type Verdict = "met" | "not_met" | "unknown";
export interface Check { label: string; verdict: Verdict; reason: string }

export interface EligibilityListing { levels: string[]; fieldsOfStudy: string[]; minGpa?: number | null; nationality?: string | null }
export interface EligibilityProfile { institution?: string | null; faculty?: string | null; major?: string | null; level?: string | null; gpa?: number | null }

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const ANY_FIELD = /^(all|any|semua)\b/;

export function checkEligibility(o: EligibilityListing, p: EligibilityProfile): Check[] {
  const out: Check[] = [];
  if (o.levels.length) {
    const want = o.levels.join(", ");
    out.push(!p.level
      ? { label: `Level: ${want}`, verdict: "unknown", reason: "Your study level is not in your profile." }
      : o.levels.includes(p.level)
        ? { label: `Level: ${want}`, verdict: "met", reason: `You are ${p.level}.` }
        : { label: `Level: ${want}`, verdict: "not_met", reason: `You are ${p.level}.` });
  }
  const fields = o.fieldsOfStudy.filter((f) => f.trim());
  if (fields.length && !fields.some((f) => ANY_FIELD.test(norm(f)))) {
    const mine = [p.major, p.faculty].filter((x): x is string => !!x).map(norm);
    const hit = fields.find((f) => mine.some((m) => m.includes(norm(f)) || norm(f).includes(m)));
    // A name mismatch is not proof: field names are free text, so never say "not met" here.
    out.push(hit
      ? { label: `Field: ${fields.join(", ")}`, verdict: "met", reason: `Your major or faculty matches "${hit}".` }
      : { label: `Field: ${fields.join(", ")}`, verdict: "unknown", reason: mine.length ? "Check whether your major counts." : "Your major is not in your profile." });
  }
  if (o.minGpa != null) {
    const label = `GPA at least ${o.minGpa.toFixed(2)}`;
    out.push(p.gpa == null ? { label, verdict: "unknown", reason: "The Hub does not store your GPA. Check it yourself." }
      : { label, verdict: p.gpa >= o.minGpa ? "met" : "not_met", reason: `Your GPA is ${p.gpa.toFixed(2)}.` });
  }
  if (o.nationality?.trim()) out.push({ label: `Nationality: ${o.nationality}`, verdict: "unknown", reason: "Check this one yourself." });
  return out;
}

export function summarize(checks: Check[]): Verdict | "open" {
  if (!checks.length) return "open";
  if (checks.some((c) => c.verdict === "not_met")) return "not_met";
  return checks.every((c) => c.verdict === "met") ? "met" : "unknown";
}

/** ITB NIM digits 4-5 are the intake year; program code digit 1 marks the level (1 = S1). Unknown stays unknown. */
export const levelFromNim = (nim: string | null | undefined): string | null => {
  const d = nim?.match(/^([123])\d{7}$/)?.[1];
  return d === "1" ? "S1" : d === "2" ? "S2" : d === "3" ? "S3" : null;
};
