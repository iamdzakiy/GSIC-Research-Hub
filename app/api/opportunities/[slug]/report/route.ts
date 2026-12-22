import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { HttpError, withErrorHandler } from "@/lib/api-utils";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const body = z.object({ reason: z.enum(["dead_link", "closed", "wrong_info"]) });

export const POST = withErrorHandler(async (request: Request, { params }: { params: { slug: string } }) => {
  if (!rateLimit(`report:${clientIp(request)}`, 5, 60 * 60_000).ok) throw new HttpError(429, "Too many reports. Try again later.");
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new HttpError(422, "Choose what is wrong.");
  const o = await prisma.opportunity.findFirst({ where: { slug: params.slug, isPublished: true }, select: { id: true } });
  if (!o) throw new HttpError(404, "Opportunity not found.");
  await prisma.listingReport.create({ data: { opportunityId: o.id, reason: parsed.data.reason } });
  return NextResponse.json({ ok: true }, { status: 201 });
});
