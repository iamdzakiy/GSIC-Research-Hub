import { NextResponse } from "next/server";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helper";
import { withErrorHandler } from "@/lib/api-utils";
import { ADMIN_FILTERS, ADMIN_PAGE, filterWhere, isAdminFilter } from "@/lib/admin-opportunities";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SORT: Record<string, Prisma.OpportunityOrderByWithRelationInput[]> = {
  deadline: [{ deadline: "asc" }], latest: [{ deadline: "desc" }], title: [{ title: "asc" }], newest: [{ createdAt: "desc" }],
};

/** One page of listings for the admin table, with a count for every filter. */
export const GET = withErrorHandler(async (request: Request) => {
  await requireAdmin(request);
  const p = new URL(request.url).searchParams;
  const filter = isAdminFilter(p.get("filter")) ? (p.get("filter") as "all") : "all";
  const q = p.get("q")?.trim().slice(0, 100);
  const page = Math.max(1, Number(p.get("page")) || 1);
  const type = p.get("type")?.trim();
  const base: Prisma.OpportunityWhereInput = {
    ...(type && ["research", "scholarship", "career", "competition"].includes(type) ? { type: type as never } : {}),
    ...(q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { organizer: { contains: q, mode: "insensitive" } }] } : {}),
  };
  const now = new Date();
  const where = { AND: [base, filterWhere(filter, now)] };
  const [items, total, counts] = await Promise.all([
    prisma.opportunity.findMany({
      where, orderBy: SORT[p.get("sort") ?? ""] ?? SORT.deadline, skip: (page - 1) * ADMIN_PAGE, take: ADMIN_PAGE,
      select: { id: true, slug: true, title: true, organizer: true, type: true, deadline: true, status: true, isPublished: true, link: true, verifiedAt: true, missingFields: true },
    }),
    prisma.opportunity.count({ where }),
    Promise.all(ADMIN_FILTERS.map(async ([k]) => [k, await prisma.opportunity.count({ where: { AND: [base, filterWhere(k, now)] } })] as const)),
  ]);
  return NextResponse.json({ ok: true, items, total, page, pageSize: ADMIN_PAGE, counts: Object.fromEntries(counts) });
});
