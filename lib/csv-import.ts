// CSV / Google Sheet import with a dry run: valid rows, errors and duplicates, before anything is saved.
import { opportunityInput, type OpportunityInput } from "@/lib/validation/opportunity";
import { findDuplicate, type DedupeItem } from "@/lib/dedupe";
import { slugify } from "@/lib/slugify";

/** RFC-4180 style: quotes, doubled quotes, commas and newlines inside quotes. */
export function parseCsv(text: string): string[][] {
  // A block copied straight from Google Sheets is tab-separated.
  const sep = text.split("\n", 1)[0]!.includes("\t") ? "\t" : ",";
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}

const LISTS = new Set(["levels", "benefitCategories", "benefits", "requiredSkills", "fieldsOfStudy", "tags", "requiredDocuments"]);
const NUMBERS = new Set(["quota", "ageMin", "ageMax", "minGpa", "teamSizeMin", "teamSizeMax"]);
export const CSV_COLUMNS = ["type", "title", "slug", "organizer", "deadline", "openDate", "link", "summary", "description", "levels", "fundingType", "fundingAmount", "tags", "requiredDocuments", "fieldsOfStudy", "minGpa", "quota", "category"];

export interface ImportRow { line: number; slug: string; title: string; keys?: string[]; data?: OpportunityInput; errors: string[]; duplicateOf?: string; action: "create" | "update" | "skip" }

export function planImport(csv: string, existing: (DedupeItem & { slug: string })[]): ImportRow[] {
  const [head, ...body] = parseCsv(csv.replace(/^\uFEFF/, ""));
  if (!head) return [];
  const keys = head.map((h) => h.trim());
  const seen = new Set<string>();
  return body.map((cells, i): ImportRow => {
    const raw: Record<string, unknown> = {};
    keys.forEach((k, j) => {
      const v = (cells[j] ?? "").trim();
      if (!v) return;
      raw[k] = LISTS.has(k) ? v.split(/[;|]/).map((x) => x.trim()).filter(Boolean) : NUMBERS.has(k) ? Number(v) : v;
    });
    const title = String(raw.title ?? "");
    const slug = slugify(String(raw.slug ?? title));
    const parsed = opportunityInput.safeParse(raw);
    if (!parsed.success) return { line: i + 2, slug, title, errors: parsed.error.issues.map((e) => `${String(e.path[0] ?? "row")}: ${e.message}`), action: "skip" };
    if (seen.has(slug)) return { line: i + 2, slug, title, errors: [`slug "${slug}" appears twice in this file`], action: "skip" };
    seen.add(slug);
    // Same slug = update (upsert). A look-alike under another slug is held back for a human.
    if (existing.some((e) => e.slug === slug)) return { line: i + 2, slug, title, data: parsed.data, keys: Object.keys(raw), errors: [], action: "update" };
    const dup = findDuplicate({ title, link: parsed.data.link }, existing);
    if (dup) return { line: i + 2, slug, title, data: parsed.data, errors: [], duplicateOf: dup.slug, action: "skip" };
    return { line: i + 2, slug, title, data: parsed.data, errors: [], action: "create" };
  });
}
