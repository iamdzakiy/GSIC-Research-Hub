import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helper";
import { withErrorHandler } from "@/lib/api-utils";
import { seedBlog } from "@/lib/blog-seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** How many built-in articles are not published yet. Changes nothing. */
export const GET = withErrorHandler(async (request: Request) => {
  await requireAdmin(request);
  const out = await seedBlog(prisma, { dry: true });
  return NextResponse.json({ ok: true, pending: out.created.length });
});

/** Publishes the missing ones and refreshes the ones nobody edited. */
export const POST = withErrorHandler(async (request: Request) => {
  await requireAdmin(request);
  const out = await seedBlog(prisma);
  return NextResponse.json({ ok: true, created: out.created.length, updated: out.updated.length });
});
