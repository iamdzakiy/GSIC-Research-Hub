import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helper";
import { withErrorHandler } from "@/lib/api-utils";
import { digestText, pickOpportunities } from "@/lib/digest";
import { siteBase } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Goal numbers from the database and this week's group message. Read-only. */
export const GET = withErrorHandler(async (request: Request) => {
  await requireAdmin(request);
  const now = new Date();
  const since = new Date(now.getTime() - 30 * 86_400_000);
  const openWhere = { isPublished: true, deadline: { gt: now }, status: { notIn: ["archived", "completed"] as ("archived" | "completed")[] } };
  const [open, accounts, newAccounts, saves, savers, posts, teams, pendingStories, opps, post] = await Promise.all([
    prisma.opportunity.count({ where: openWhere }),
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.user.count({ where: { deletedAt: null, createdAt: { gte: since } } }),
    prisma.savedOpportunity.count({ where: { createdAt: { gte: since } } }),
    prisma.savedOpportunity.groupBy({ by: ["userId"], where: { createdAt: { gte: since } } }),
    prisma.blogPost.count({ where: { status: "published", publishedAt: { gte: since } } }),
    prisma.teamCall.count({ where: { applications: { some: { status: "accepted" } } } }),
    prisma.blogPost.count({ where: { series: "Cerita Lolos", status: "draft" } }),
    prisma.opportunity.findMany({ where: openWhere, select: { slug: true, title: true, type: true, organizer: true, deadline: true }, orderBy: { deadline: "asc" }, take: 60 }),
    prisma.blogPost.findFirst({ where: { status: "published" }, select: { slug: true, title: true }, orderBy: { publishedAt: "desc" } }),
  ]);
  return NextResponse.json({
    ok: true,
    goals: [
      { label: "Open opportunities", value: open, target: 40 },
      { label: "Saves per person who saved, last 30 days", value: savers.length ? Math.round((saves / savers.length) * 10) / 10 : 0, target: 2 },
      { label: "Articles published, last 30 days", value: posts, target: 2 },
      { label: "Team posts that got a member (all time)", value: teams, target: 10 },
      { label: "New accounts, last 30 days", value: newAccounts, note: `${accounts} accounts in total` },
    ],
    pendingStories,
    digest: digestText(pickOpportunities(opps, now), post, siteBase()),
  });
});
