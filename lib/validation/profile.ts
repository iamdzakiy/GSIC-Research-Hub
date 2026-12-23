// Profile fields shared by sign-up (API + form) and the profile editor. English messages only.
import { z } from "zod";
import { FACULTY_MAJOR_MAP } from "@/lib/types";
import { nimError, storedNim } from "@/lib/nim";
import { CATEGORY_IDS } from "@/lib/competitions";
import { FIELD_IDS, HARD_SKILLS, INTEREST_IDS, PKM_ROLE_IDS, PREFERRED_ROLE_IDS, SOFT_SKILLS, normalizeLinkedIn } from "@/lib/profile-options";

const pick = (allowed: readonly string[], max: number) =>
  z.array(z.string()).max(max, `Pick at most ${max}`).transform((a) => Array.from(new Set(a.filter((x) => allowed.includes(x)))));

/** "08…", "8…", "628…" and "+62 8…" all become 628…; other numbers keep their country code. Digits only. */
export function normalizePhone(v: string): string {
  const plus = v.trim().startsWith("+");
  let d = v.replace(/\D/g, "");
  if (!plus) {
    if (d.startsWith("00")) d = d.slice(2);
    else if (d.startsWith("0")) d = `62${d.slice(1)}`;
    else if (d.startsWith("8")) d = `62${d}`;
  }
  return d.startsWith("620") ? `62${d.slice(3)}` : d;
}

/** Required WhatsApp number. Any common way of typing it is accepted and stored joined. */
export const whatsappSchema = z
  .string({ required_error: "WhatsApp number is required" })
  .trim()
  .min(1, "WhatsApp number is required")
  .max(40, "That number is too long")
  .regex(/^[+0-9\s().\/-]+$/, "Type the number only, for example 08123456789")
  .refine((v) => { const n = normalizePhone(v).length; return n >= 9 && n <= 15; }, "Check the number, for example 08123456789")
  .transform(normalizePhone);

/** Required Line ID, free format. */
export const lineIdSchema = z
  .string({ required_error: "ID Line is required" })
  .trim()
  .min(1, "ID Line is required")
  .max(60, "Keep it under 60 characters");

/** Required LinkedIn profile URL, normalised to https://www.linkedin.com/in/<slug>. */
export const linkedinSchema = z
  .string({ required_error: "LinkedIn profile is required" })
  .trim()
  .min(1, "LinkedIn profile is required")
  .transform((v, ctx) => {
    const n = normalizeLinkedIn(v);
    if (!n) ctx.addIssue({ code: "custom", message: "Use a link like linkedin.com/in/your-name" });
    return n ?? v;
  });

const optionalUrl = (host: RegExp, msg: string) =>
  z.string().trim().max(300).transform((v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v))
    .refine((v) => !v || (/^https:\/\/[^\s]+$/i.test(v) && host.test(new URL(v).hostname)), msg).nullish();

/** Preset (`/avatars/<name>.svg`) or an image in our own public avatar bucket. */
export function isAllowedAvatar(u: string): boolean {
  if (/^\/avatars\/[a-z0-9-]+\.svg$/.test(u)) return true;
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
  const bucket = process.env.NEXT_PUBLIC_SUPABASE_AVATAR_BUCKET || "avatars";
  return !!base && u.startsWith(`${base}/storage/v1/object/public/${bucket}/`);
}

export const USERNAME_RE = /^[a-z0-9_]{3,20}$/;
const achievement = z.object({
  title: z.string().trim().min(2, "Name the competition or award").max(100),
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  result: z.string().trim().max(60).optional(),
});

/** Fields the user can edit. Everything is optional so partial updates work. */
export const profileFields = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80, "Name must be at most 80 characters").optional(),
  faculty: z.string().trim().max(20).optional(),
  major: z.string().trim().max(80).optional(),
  majorCode: z.string().trim().max(10).optional(),
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  whatsapp: whatsappSchema.optional(),
  avatarUrl: z.string().trim().max(2000).refine(isAllowedAvatar, "Pick a preset or upload a photo").nullish(),
  username: z.string().trim().toLowerCase().regex(USERNAME_RE, "Use 3–20 characters: a–z, 0–9 or _").optional(),
  headline: z.string().trim().max(80, "Keep it under 80 characters").optional(),
  competitionInterests: pick(CATEGORY_IDS, 8).optional(),
  openToTeam: z.boolean().optional(),
  directoryVisible: z.boolean().optional(),
  portfolioUrl: optionalUrl(/./, "Use a full link, e.g. https://behance.net/you"),
  githubUrl: optionalUrl(/(^|\.)github\.com$/i, "Use a link like github.com/your-name"),
  lineId: lineIdSchema.optional(),
  achievements: z.array(achievement).max(5, "Add at most 5").optional(),
  classcardTheme: z.enum(["blue", "mint", "cream", "dark", "purple", "sunset"]).optional(),
  bio: z.string().trim().max(500, "Bio must be at most 500 characters").optional(),
  skills: pick(HARD_SKILLS, 12).optional(), // hard skills (column kept as `skills`)
  softSkills: pick(SOFT_SKILLS, 8).optional(),
  interests: pick(INTEREST_IDS, 8).optional(),
  preferredRole: z.string().nullish().refine((v) => !v || PREFERRED_ROLE_IDS.includes(v), "Unknown role"),
  pkmRole: z.string().nullish().refine((v) => !v || PKM_ROLE_IDS.includes(v), "Unknown PKM role"),
  fields: pick(FIELD_IDS, 7).optional(),
  institution: z.string().trim().min(1).max(80).optional(),
  nim: z.string().trim().max(30, "That is too long").optional(),
  linkedinUrl: linkedinSchema.optional(),
  // sync fields written by AuthContext
  emailConfirmed: z.boolean().optional(),
  provider: z.string().max(30).optional(),
  lastSignInAt: z.string().optional(),
});

/** Checks that the chosen major belongs to the chosen faculty/school. */
export function refineFacultyMajor<T extends { faculty?: string; major?: string }>(d: T, ctx: z.RefinementCtx) {
  if (d.faculty) {
    const majors = FACULTY_MAJOR_MAP[d.faculty];
    if (!majors) return ctx.addIssue({ code: "custom", path: ["faculty"], message: "Choose a faculty or school from the list" });
    if (d.major && !majors.some((m) => m.name === d.major)) ctx.addIssue({ code: "custom", path: ["major"], message: "Choose a major from the selected faculty or school" });
  } else if (d.major) ctx.addIssue({ code: "custom", path: ["faculty"], message: "Choose a faculty or school first" });
}

/** NIM (ITB) or student ID (other institutions), checked against the chosen institution. Empty is allowed unless `required`. */
export function refineNim<T extends { nim?: string; institution?: string }>(d: T, ctx: z.RefinementCtx, required = false) {
  if (d.nim === undefined || d.nim === "") {
    if (required) ctx.addIssue({ code: "custom", path: ["nim"], message: nimError(d.institution, "") ?? "Enter your NIM" });
    return;
  }
  const err = nimError(d.institution, d.nim);
  if (err) ctx.addIssue({ code: "custom", path: ["nim"], message: err });
}

export const profileUpdateSchema = profileFields.superRefine((d, ctx) => { refineFacultyMajor(d, ctx); refineNim(d, ctx); });

/** Prisma `data` object from a validated profile (undefined values are skipped). */
export function profileToData(p: z.infer<typeof profileFields>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const set = (k: string, v: unknown) => { if (v !== undefined) out[k] = v; };
  set("name", p.name); set("faculty", p.faculty); set("major", p.major);
  if (p.faculty && p.major) {
    set("majorCode", FACULTY_MAJOR_MAP[p.faculty]?.find((m) => m.name === p.major)?.code);
  }
  if (p.nim) out.nim = storedNim(p.institution, p.nim);
  set("year", p.year); set("whatsapp", p.whatsapp); set("avatarUrl", p.avatarUrl); set("classcardTheme", p.classcardTheme);
  set("bio", p.bio); set("skills", p.skills); set("softSkills", p.softSkills); set("interests", p.interests);
  if (p.preferredRole !== undefined) out.preferredRole = p.preferredRole || null;
  if (p.pkmRole !== undefined) out.pkmRole = p.pkmRole || null;
  set("fields", p.fields); set("institution", p.institution); set("linkedinUrl", p.linkedinUrl);
  set("username", p.username); set("headline", p.headline); set("competitionInterests", p.competitionInterests);
  set("openToTeam", p.openToTeam); set("directoryVisible", p.directoryVisible); set("achievements", p.achievements);
  if (p.portfolioUrl !== undefined) out.portfolioUrl = p.portfolioUrl || null;
  if (p.githubUrl !== undefined) out.githubUrl = p.githubUrl || null;
  set("lineId", p.lineId);
  set("emailConfirmed", p.emailConfirmed); set("provider", p.provider);
  if (p.lastSignInAt) { const d = new Date(p.lastSignInAt); if (!Number.isNaN(+d)) out.lastSignInAt = d; }
  return out;
}
