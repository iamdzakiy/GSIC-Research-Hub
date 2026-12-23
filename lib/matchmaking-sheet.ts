// ============================================================
// Write-through / read for the "GSIC Connection Matching Team Database" sheet.
//   Tab "Database": headers on row 3, row 5 is the "Contoh" example, rows from 6 are free.
// Rules: headers are found by NAME; never reorder or rename existing columns; never touch rows
// the app did not create (matched by the Email column) or that are not empty; never use
// writeSheet() from lib/googleSheets.ts (it clears the whole tab).
// Writes go through the outbox (lib/outbox.ts), which holds a single-writer lease, so the
// in-process serial() chain below is only a second guard within one instance.
// Env: MATCHMAKING_SHEET_ID (optional, defaults to the GSIC sheet), GOOGLE_SHEETS_CLIENT_EMAIL,
//      GOOGLE_SHEETS_PRIVATE_KEY. Without credentials every call is a quiet no-op.
// ============================================================
import "server-only";
import { google } from "googleapis";
import { prisma } from "@/lib/prisma";
import { COMPETITION_CATEGORIES } from "@/lib/competitions";
import { FIELDS, INTERESTS, PKM_ROLES, PKM_SCHEMES, joinRoles, labelOf, rolesLabel, splitRoles } from "@/lib/profile-options";
import type { Candidate } from "@/lib/matchmaking";

const DEFAULT_SHEET_ID = "13pRyUeItGva-t-2cmJmQsydK5j1jo0NZQa6eoYoQG_s";
const TAB = "Database";
const HEADER_IDX = 2; // row 3
const FIRST_FREE_IDX = 5; // row 6; row 5 is the example
const OWN_HEADERS = ["NIM", "Email", "WhatsApp", "Hard Skills", "Soft Skills", "CV", "Updated At", "Headline", "Competition Interests", "Open to Team", "Portfolio", "Line", "GitHub", "Profile URL"] as const;

export const sheetConfigured = () => !!(process.env.GOOGLE_SHEETS_CLIENT_EMAIL && process.env.GOOGLE_SHEETS_PRIVATE_KEY);
const sheetId = () => process.env.MATCHMAKING_SHEET_ID || DEFAULT_SHEET_ID;

function client() {
  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
    key: (process.env.GOOGLE_SHEETS_PRIVATE_KEY ?? "").replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  return google.sheets({ version: "v4", auth });
}

const colLetter = (i: number) => { let s = ""; for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
const norm = (s: unknown) => String(s ?? "").trim().toLowerCase();
const list = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

// ---------- value mapping (app <-> sheet) ----------
/** SITH majors 104/106 are "SITH-S" (Sains), the rest "SITH-R" (Rekayasa). Other faculties use the plain code. */
export function sheetFaculty(faculty?: string | null, majorCode?: string | null): string {
  if (!faculty) return "";
  if (faculty !== "SITH") return faculty;
  return majorCode === "104" || majorCode === "106" ? "SITH-S" : majorCode ? "SITH-R" : "SITH";
}
const facultyBase = (s: string) => s.split("-")[0]!.trim().toUpperCase();

/** ["pkm-re","pkm-ki","bcc"] -> "PKM - RE, KI, Business case competitions" */
export function interestsToCell(ids: string[]): string {
  const pkm = PKM_SCHEMES.filter((s) => ids.includes(s.id)).map((s) => s.code);
  const other = ids.filter((i) => !i.startsWith("pkm-")).map((i) => labelOf(INTERESTS, i));
  return [pkm.length ? `PKM - ${pkm.join(", ")}` : "", ...other].filter(Boolean).join(", ");
}
/** Inverse of interestsToCell; also reads hand-typed cells such as "PKM - RE, KI, GFT". */
export function cellToInterests(text: string): string[] {
  const out: string[] = [];
  for (const raw of list(text.replace(/^PKM\s*-\s*/i, "PKM - "))) {
    const tok = raw.replace(/^PKM\s*-\s*/i, "").trim();
    const scheme = PKM_SCHEMES.find((s) => s.code.toLowerCase() === tok.toLowerCase());
    const other = INTERESTS.find((i) => i.label.toLowerCase() === tok.toLowerCase());
    const id = scheme?.id ?? other?.id;
    if (id && !out.includes(id)) out.push(id);
  }
  return out;
}
/** One id, or two joined the way profiles store them when the cell holds "Hacker + Methodology / Data Analyst". */
function cellToRole(text: string): string | null {
  return joinRoles(splitRoles(text.split("+").map(partToRole).filter(Boolean).join(","))) || null;
}
function partToRole(text: string): string | null {
  const t = norm(text);
  if (!t) return null;
  if (/hacker/.test(t)) return "hacker";
  if (/hipster/.test(t)) return "hipster";
  if (/hustler/.test(t)) return "hustler";
  if (/strateg|business/.test(t)) return "strategy-analyst";
  if (/lead|principal|\bpi\b/.test(t)) return "research-lead";
  if (/analy|method|data/.test(t)) return "methodology-analyst";
  if (/literat|content|writer/.test(t)) return "literature-content";
  if (/financ|project|manage|\bpm\b/.test(t)) return "finance-pm";
  return null;
}
function cellToPkmRole(text: string): string | null {
  const t = norm(text);
  return PKM_ROLES.find((r) => t.startsWith(r.id))?.id ?? null;
}
function cellToFields(text: string): string[] {
  const map: [RegExp, string][] = [[/scien/, "science"], [/engineer/, "engineering"], [/business/, "business"], [/social|humanit/, "social-humanities"], [/health/, "health"], [/art|design/, "art-design"], [/tech/, "technology"]];
  return Array.from(new Set(list(text).flatMap((f) => map.filter(([re]) => re.test(norm(f))).map(([, id]) => id))));
}

export interface SheetUser {
  email: string; name: string | null; preferredRole: string | null; pkmRole: string | null; interests: string[]; fields: string[];
  major: string | null; majorCode: string | null; institution: string; faculty: string | null; linkedinUrl: string | null;
  whatsapp: string | null; skills: string[]; softSkills: string[]; cvPath: string | null; updatedAt: Date;
  nim?: string | null;
  headline: string | null; competitionInterests: string[]; openToTeam: boolean; portfolioUrl: string | null; githubUrl: string | null; lineId?: string | null; username: string | null;
}

const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");

export function userCells(u: SheetUser): Record<string, string> {
  return {
    "Name": u.name ?? "",
    "Preferred Role": rolesLabel(u.preferredRole),
    "Role in PKM": u.pkmRole ? labelOf(PKM_ROLES, u.pkmRole) : "",
    "Research Interests": interestsToCell(u.interests),
    "Field": u.fields.map((f) => labelOf(FIELDS, f)).join(", "),
    "Major": u.major ?? "",
    "Institution": u.institution,
    "Faculty": sheetFaculty(u.faculty, u.majorCode),
    "LinkedIn": u.linkedinUrl ?? "",
    "NIM": u.nim ?? "",
    "Email": u.email,
    "WhatsApp": u.whatsapp ?? "",
    "Hard Skills": u.skills.join(", "),
    "Soft Skills": u.softSkills.join(", "),
    "CV": u.cvPath ? "Yes" : "",
    "Updated At": u.updatedAt.toISOString(),
    "Headline": u.headline ?? "",
    "Competition Interests": u.competitionInterests.map((c) => labelOf(COMPETITION_CATEGORIES, c)).join(", "),
    "Open to Team": u.openToTeam ? "Yes" : "No",
    "Portfolio": u.portfolioUrl ?? "",
    "Line": u.lineId ?? "",
    "GitHub": u.githubUrl ?? "",
    "Profile URL": u.username && site() ? `${site()}/u/${u.username}` : "",
  };
}

/** Every cell the app writes, blanked (used when an account is deleted). */
export function blankCells(): Record<string, string> {
  const blank = userCells({ email: "", name: null, preferredRole: null, pkmRole: null, interests: [], fields: [], major: null, majorCode: null, institution: "", faculty: null, linkedinUrl: null, whatsapp: null, skills: [], softSkills: [], cvPath: null, updatedAt: new Date(0), headline: null, competitionInterests: [], openToTeam: false, portfolioUrl: null, githubUrl: null, username: null });
  return Object.fromEntries(Object.keys(blank).map((k) => [k, ""]));
}

// ---------- sheet access ----------
interface Table { rows: string[][]; col: Map<string, number> }

async function load(): Promise<Table> {
  const res = await client().spreadsheets.values.get({ spreadsheetId: sheetId(), range: `${TAB}!A1:ZZ3000` });
  const rows = (res.data.values ?? []) as string[][];
  const col = new Map<string, number>();
  (rows[HEADER_IDX] ?? []).forEach((h, i) => { const k = norm(h); if (k && !col.has(k)) col.set(k, i); });
  return { rows, col };
}

/** The sheet may have a small grid (this one started at 34 rows x 11 columns). Grows it so writes past the edge do not fail. */
async function ensureGrid(minCols: number, minRows: number): Promise<void> {
  const sheets = client();
  const meta = await sheets.spreadsheets.get({ spreadsheetId: sheetId(), fields: "sheets.properties(sheetId,title,gridProperties)" });
  const p = meta.data.sheets?.find((x) => x.properties?.title === TAB)?.properties;
  if (!p || p.sheetId == null) return;
  const requests: object[] = [];
  const cols = p.gridProperties?.columnCount ?? 0, rows = p.gridProperties?.rowCount ?? 0;
  if (cols < minCols) requests.push({ appendDimension: { sheetId: p.sheetId, dimension: "COLUMNS", length: minCols - cols } });
  if (rows < minRows) requests.push({ appendDimension: { sheetId: p.sheetId, dimension: "ROWS", length: minRows - rows } });
  if (requests.length) await sheets.spreadsheets.batchUpdate({ spreadsheetId: sheetId(), requestBody: { requests } });
}

/** Appends any missing own headers to the right of the last existing one. Returns the (possibly extended) table. */
async function ensureHeaders(t: Table): Promise<Table> {
  const missing = OWN_HEADERS.filter((h) => !t.col.has(norm(h)));
  if (!missing.length) return t;
  let next = Math.max(...t.col.values(), -1) + 1;
  await ensureGrid(next + missing.length, HEADER_IDX + 1);
  const data = missing.map((h) => { t.col.set(norm(h), next); return { range: `${TAB}!${colLetter(next++)}${HEADER_IDX + 1}`, values: [[h]] }; });
  await client().spreadsheets.values.batchUpdate({ spreadsheetId: sheetId(), requestBody: { valueInputOption: "RAW", data } });
  return t;
}

let chain: Promise<unknown> = Promise.resolve();
const serial = <T>(fn: () => Promise<T>): Promise<T> => { const p = chain.then(fn, fn); chain = p.catch(() => undefined); return p; };

/** Upserts users into the sheet with one read and one write. Returns counts. */
export function upsertUsers(users: SheetUser[]): Promise<{ updated: number; added: number }> {
  return serial(async () => {
    const t = await ensureHeaders(await load());
    const emailCol = t.col.get("email")!, nameCol = t.col.get("name"), noCol = t.col.get("no");
    const byEmail = new Map<string, number>();
    const free: number[] = [];
    t.rows.forEach((r, i) => {
      if (i < FIRST_FREE_IDX) return;
      const e = norm(r[emailCol]);
      if (e) byEmail.set(e, i);
      else if (!norm(nameCol === undefined ? "" : r[nameCol]) && !r.some((c, ci) => ci !== noCol && norm(c))) free.push(i);
    });
    let nextIdx = Math.max(t.rows.length, FIRST_FREE_IDX);
    let nextNo = Math.max(0, ...t.rows.slice(FIRST_FREE_IDX).map((r) => Number(noCol === undefined ? 0 : r[noCol]) || 0)) + 1;
    const data: { range: string; values: string[][] }[] = [];
    let updated = 0, added = 0;

    for (const u of users) {
      const key = norm(u.email);
      let idx = byEmail.get(key);
      if (idx === undefined) {
        idx = free.shift();
        if (idx === undefined) {
          idx = nextIdx++;
          if (noCol !== undefined) data.push({ range: `${TAB}!${colLetter(noCol)}${idx + 1}`, values: [[String(nextNo++)]] });
        }
        byEmail.set(key, idx);
        added++;
      } else updated++;
      for (const [header, value] of Object.entries(userCells(u))) {
        const c = t.col.get(norm(header));
        if (c !== undefined) data.push({ range: `${TAB}!${colLetter(c)}${idx + 1}`, values: [[value]] });
      }
    }
    if (data.length) {
      await ensureGrid(Math.max(...t.col.values()) + 1, nextIdx + 1);
      await client().spreadsheets.values.batchUpdate({ spreadsheetId: sheetId(), requestBody: { valueInputOption: "RAW", data } });
    }
    return { updated, added };
  });
}

const USER_SELECT = { nim: true, email: true, name: true, preferredRole: true, pkmRole: true, interests: true, fields: true, major: true, majorCode: true, institution: true, faculty: true, linkedinUrl: true, whatsapp: true, skills: true, softSkills: true, cvPath: true, updatedAt: true, headline: true, competitionInterests: true, openToTeam: true, portfolioUrl: true, githubUrl: true, lineId: true, username: true } as const;

/** Called by the outbox: upserts these users' rows with their current DB data (deleted accounts are skipped). */
export async function syncUsersToSheet(userIds: string[]) {
  const users = await prisma.user.findMany({ where: { id: { in: userIds }, deletedAt: null }, select: USER_SELECT });
  return users.length ? upsertUsers(users) : { updated: 0, added: 0 };
}

/** Called by the outbox: blanks the app's cells in rows matched by Email. Never deletes rows, so row numbers stay put. */
export function clearSheetRows(emails: string[]): Promise<number> {
  return serial(async () => {
    const t = await load();
    const emailCol = t.col.get("email");
    if (emailCol === undefined) return 0;
    const keys = new Set(emails.map(norm));
    const cells = blankCells();
    const data: { range: string; values: string[][] }[] = [];
    let n = 0;
    t.rows.forEach((r, i) => {
      if (i < FIRST_FREE_IDX || !keys.has(norm(r[emailCol]))) return;
      n++;
      for (const header of Object.keys(cells)) {
        const c = t.col.get(norm(header));
        if (c !== undefined) data.push({ range: `${TAB}!${colLetter(c)}${i + 1}`, values: [[""]] });
      }
    });
    if (data.length) await client().spreadsheets.values.batchUpdate({ spreadsheetId: sheetId(), requestBody: { valueInputOption: "RAW", data } });
    return n;
  });
}

/** Queues a mirror of one profile. Never throws: a sheet problem must not fail registration or a profile save. */
export async function syncProfileToSheet(userId: string): Promise<void> {
  try {
    const { enqueue } = await import("@/lib/outbox");
    await enqueue("sheet_upsert", { userId });
  } catch (e) {
    console.error("[matchmaking-sheet] could not queue sync:", (e as Error).message);
  }
}

/** Admin re-sync of every profile. Throws on failure so the admin sees the reason. */
export async function syncAllProfiles(): Promise<{ updated: number; added: number; total: number }> {
  if (!sheetConfigured()) throw new Error("Google Sheets credentials are not set (GOOGLE_SHEETS_CLIENT_EMAIL, GOOGLE_SHEETS_PRIVATE_KEY).");
  const users = await prisma.user.findMany({ where: { deletedAt: null }, select: USER_SELECT, orderBy: { createdAt: "asc" } });
  const r = { ...(await upsertUsers(users)), total: users.length };
  const { setMarker } = await import("@/lib/outbox");
  await setMarker("lastSheetSyncAt", new Date().toISOString());
  return r;
}

/**
 * Daily reconcile: re-upserts users changed since the last successful sync, and rewrites every
 * app-owned row (one with an Email) so hand edits in the sheet are replaced by the website's data.
 * Rows without an Email (typed by hand) are never touched.
 */
export async function reconcileSheet(): Promise<{ rows: number } | null> {
  if (!sheetConfigured()) return null;
  const users = await prisma.user.findMany({ where: { deletedAt: null }, select: USER_SELECT, orderBy: { createdAt: "asc" } });
  const r = await upsertUsers(users);
  const { setMarker } = await import("@/lib/outbox");
  await setMarker("lastSheetSyncAt", new Date().toISOString());
  return { rows: r.updated + r.added };
}

/** Reads every person in the sheet (including rows typed by hand). Skips the example row and empty rows. */
export async function readSheetCandidates(): Promise<Candidate[]> {
  const { rows, col } = await load();
  const get = (r: string[], h: string) => { const c = col.get(norm(h)); return c === undefined ? "" : String(r[c] ?? "").trim(); };
  const out: Candidate[] = [];
  rows.forEach((r, i) => {
    if (i < FIRST_FREE_IDX) return;
    const name = get(r, "Name");
    if (!name) return;
    const email = get(r, "Email").toLowerCase();
    const linkedin = get(r, "LinkedIn") || null;
    out.push({
      key: email || linkedin?.toLowerCase() || `sheet-row-${i + 1}`,
      name,
      preferredRole: cellToRole(get(r, "Preferred Role")),
      pkmRole: cellToPkmRole(get(r, "Role in PKM")),
      interests: cellToInterests(get(r, "Research Interests")),
      fields: cellToFields(get(r, "Field")),
      major: get(r, "Major"),
      faculty: facultyBase(get(r, "Faculty")),
      institution: get(r, "Institution") || "ITB",
      linkedinUrl: linkedin,
      skills: list(get(r, "Hard Skills")),
      source: "sheet",
    });
  });
  return out;
}
