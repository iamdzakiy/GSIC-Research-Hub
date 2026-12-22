import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-utils";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const body = z.object({ kind: z.enum(["view", "click"]) });

/** Anonymous counters for the admin's simple stats. */
export const POST = withErrorHandler(async (request: Request, { params }: { params: { slug: string } }) => {
  const parsed = body.safeParse(JSON.parse((await request.text()) || "null"));
  if (parsed.success && rateLimit(`track:${clientIp(request)}:${params.slug}:${parsed.data.kind}`, 3, 60 * 60_000).ok) {
    const field = parsed.data.kind === "view" ? "views" : "clicks";
    await prisma.opportunity.updateMany({ where: { slug: params.slug, isPublished: true }, data: { [field]: { increment: 1 } } });
  }
  return NextResponse.json({ ok: true });
});
