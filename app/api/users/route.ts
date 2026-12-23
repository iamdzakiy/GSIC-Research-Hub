import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireAuth, requireUser } from "@/lib/auth-helper";
import { withErrorHandler, parsePagination, zodFieldErrors } from "@/lib/api-utils";
import { mapPrismaUserToProfile } from "@/services/userService";
import { profileResponse } from "@/lib/cv";
import { syncProfileToSheet } from "@/lib/matchmaking-sheet";
import { saveUser } from "@/lib/save-user";
import { upsertUser } from "@/lib/create-user";
import { uniqueUsername } from "@/lib/username";
import { profileUpdateSchema, profileToData } from "@/lib/validation/profile";

/**
 * Create the signed-in user's own profile row (first sign-in).
 * The id always comes from the verified token (never the body) and the role is always "user":
 * roles are only ever changed by an admin through PUT or by scripts/create-admins.ts.
 */
export const POST = withErrorHandler(async (request: Request) => {
  const user = await requireAuth(request);
  const body = await request.json().catch(() => null);
  if (!body?.email) return NextResponse.json({ error: "Missing email" }, { status: 400 });

  // Default the display name to the email's local part when none was given.
  const name = typeof body.name === "string" && body.name.trim().length >= 2 ? body.name : String(body.email).split("@")[0];
  const parsed = profileUpdateSchema.safeParse({ ...body, name });
  if (!parsed.success) return NextResponse.json({ error: "Invalid profile data" }, { status: 400 });
  const data = profileToData(parsed.data);

  const saved = await upsertUser({
    where: { id: user.id },
    // existing rows keep their role/verification; only profile fields are refreshed
    update: { ...data, email: String(body.email) },
    create: { id: user.id, email: String(body.email), htaId: body.htaId ?? "", username: await uniqueUsername(String(data.name ?? name)), ...data, role: "user", provider: body.provider || "email" },
  });
  await syncProfileToSheet(saved.id);
  return NextResponse.json(await profileResponse(saved), { status: 201 });
});

export const PUT = withErrorHandler(async (request: Request) => {
  const user = await requireUser(request);
  const body = await request.json().catch(() => ({}));
  const id = body.id || user.id;
  if (user.role !== "admin" && id !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid profile data", fieldErrors: zodFieldErrors(parsed.error) }, { status: 400 });
  const data: Record<string, unknown> = profileToData(parsed.data);
  if (user.role === "admin" && (body.role === "admin" || body.role === "user")) data.role = body.role;

  const updated = await saveUser(id, data);
  return NextResponse.json(await profileResponse(updated));
});

/** Admin only, paginated. `q` looks in name, NIM and email. */
export const GET = withErrorHandler(async (request: Request) => {
  await requireAdmin(request);
  const { skip, take } = parsePagination(request.url);
  const p = new URL(request.url).searchParams;
  const q = p.get("q")?.trim().slice(0, 100);
  const like = { contains: q, mode: "insensitive" as const };
  const verified = p.get("verified");
  const where = {
    ...(q ? { OR: [{ name: like }, { nim: like }, { email: like }] } : {}),
    ...(p.get("faculty") ? { faculty: p.get("faculty")! } : {}),
    ...(p.get("majorCode") ? { majorCode: p.get("majorCode")! } : {}),
    ...(verified === "verified" || verified === "unverified" ? { isVerified: verified === "verified" } : {}),
  };
  const [users, total] = await Promise.all([
    prisma.user.findMany({ where, orderBy: [{ createdAt: "desc" }, { id: "asc" }], skip, take }),
    prisma.user.count({ where }),
  ]);
  return NextResponse.json({ users: users.map(mapPrismaUserToProfile), total, page: Math.floor(skip / take) + 1, pageSize: take });
});
