// Shared by the client forms AND the API routes (single source of truth).
import { z } from "zod";
import { isItb, parseNim } from "@/lib/nim";
import { refineNim, whatsappSchema } from "@/lib/validation/profile";

export const emailSchema = z
  .string({ required_error: "Email is required" })
  .trim()
  .toLowerCase()
  .min(1, "Email is required")
  .max(254, "Email is too long")
  .email("Enter a valid email address");

export const passwordSchema = z
  .string({ required_error: "Password is required" })
  .min(8, "Use at least 8 characters")
  .max(72, "Use at most 72 characters")
  .regex(/[A-Za-z]/, "Include at least one letter")
  .regex(/[0-9]/, "Include at least one number");

export const nameSchema = z
  .string({ required_error: "Name is required" })
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(80, "Name must be at most 80 characters");

/** Everything sign-up asks for. Faculty, major and intake year come from the NIM; the rest is asked when a feature needs it. */
const signupFields = z.object({
  name: nameSchema, email: emailSchema, password: passwordSchema, confirm: z.string({ required_error: "Type your password again" }).min(1, "Type your password again"),
  institution: z.string().trim().min(2, "Enter your university").max(80).default("ITB"),
  nim: z.string({ required_error: "Enter your NIM" }).trim().max(30, "That is too long"),
  whatsapp: whatsappSchema,
});
export const registerSchema = signupFields.superRefine((d, ctx) => {
  if (d.confirm !== d.password) ctx.addIssue({ code: "custom", path: ["confirm"], message: "Passwords do not match" });
  refineNim(d, ctx, true);
});

/** What an ITB NIM already says about its owner. */
export function profileFromNim(institution: string, nim: string): { faculty?: string; major?: string; year?: number } {
  if (!isItb(institution)) return {};
  const n = parseNim(nim);
  return n.valid ? { faculty: n.faculty, major: n.major, year: n.intakeYear ?? undefined } : {};
}
export const signInSchema = z.object({ email: emailSchema, password: z.string().min(1, "Password is required") });
export const emailOnlySchema = z.object({ email: emailSchema });
export const resetPasswordSchema = z
  .object({ password: passwordSchema, confirm: z.string() })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Passwords do not match" });

export type RegisterInput = z.infer<typeof registerSchema>;

/** Returns `{ field: message }` for the first issue of each field. */
export function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of err.issues) {
    const k = String(i.path[0] ?? "form");
    if (!out[k]) out[k] = i.message;
  }
  return out;
}

/** Optional allow-list, e.g. AUTH_ALLOWED_EMAIL_DOMAINS="itb.ac.id,mahasiswa.itb.ac.id,gmail.com". Empty allows every domain. */
export function isAllowedEmailDomain(email: string, allowList = process.env.AUTH_ALLOWED_EMAIL_DOMAINS ?? ""): boolean {
  const domains = allowList.split(",").map((d) => d.trim().toLowerCase().replace(/^@/, "")).filter(Boolean);
  if (domains.length === 0) return true;
  const host = email.split("@")[1]?.toLowerCase() ?? "";
  return domains.some((d) => host === d || host.endsWith(`.${d}`));
}
