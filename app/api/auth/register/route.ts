import { NextResponse } from "next/server";
import { profileFromNim, registerSchema } from "@/lib/validation/auth";
import { profileToData } from "@/lib/validation/profile";
import { fail, guard, mapServerError } from "@/lib/auth-route";
import { siteUrl, supabaseAdmin } from "@/lib/supabaseAdmin";
import { renderWelcomeEmail } from "@/lib/email-templates";
import { sendViaOutbox } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { syncProfileToSheet } from "@/lib/matchmaking-sheet";
import { upsertUser } from "@/lib/create-user";
import { uniqueUsername } from "@/lib/username";
import { NIM_TAKEN } from "@/lib/nim";

export const runtime = "nodejs";

const ALREADY = "This email is already registered. Sign in or reset your password.";
export async function POST(req: Request) {
  const g = await guard(req, "register", registerSchema);
  if (!g.ok) return g.res;
  // `confirm` was checked by the schema. It is dropped here so it never reaches the stored metadata.
  const { name, email, password, confirm: _confirm, ...asked } = g.data;
  const profile = { ...asked, ...profileFromNim(asked.institution, asked.nim) };
  const admin = supabaseAdmin();
  try {
    const nim = profileToData(profile).nim as string | undefined;
    if (nim && (await prisma.user.findUnique({ where: { nim }, select: { id: true } }))) return fail(409, NIM_TAKEN, { fieldErrors: { nim: NIM_TAKEN } });
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, ...profile },
    });
    if (error || !data.user) {
      if (error && (error.status === 422 || /already|exists|registered/i.test(error.message))) {
        return fail(409, ALREADY, { fieldErrors: { email: ALREADY } });
      }
      throw error ?? new Error("Supabase did not return a user");
    }

    try {
      const fields = profileToData(profile);
      await upsertUser({
        where: { id: data.user.id },
        update: { ...fields, name, email, emailConfirmed: true },
        create: {
          id: data.user.id,
          email,
          name,
          username: await uniqueUsername(name),
          htaId: `HTA-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
          ...fields,
          emailConfirmed: true,
          role: "user",
          provider: "email",
        },
      });
    } catch (e) {
      await admin.auth.admin.deleteUser(data.user.id).catch((d) => console.error("[register] rollback failed:", d));
      throw e;
    }

    await syncProfileToSheet(data.user.id);
    const row = await prisma.user.findUnique({ where: { id: data.user.id }, select: { username: true, major: true, faculty: true } });
    await sendViaOutbox(email, renderWelcomeEmail({ name, email, siteUrl: siteUrl(req), major: row?.major, faculty: row?.faculty, username: row?.username }), `welcome:${data.user.id}`);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return mapServerError(e);
  }
}
