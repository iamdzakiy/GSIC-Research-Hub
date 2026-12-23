import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helper";
import { withErrorHandler } from "@/lib/api-utils";
import { digestText, pickOpportunities } from "@/lib/digest";
import { countPerWeek, weekEnds } from "@/lib/admin-opportunities";
import { siteBase } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Goal numbers from the database and this week's group message. Read-only. */
export const GET = withErrorHandler(async (request: Request) => {
  await requireAdmin(request);
  const now = new Date();
  const since = new Date(now.getTime() - 30 * 86_400_000);
  const weeks = weekEnds(now);
  const first = weeks[0]!.from;
  const openWhere = { isPublished: true, deadline: { gt: now }, status: { notIn: ["archived", "completed"] as ("archived" | "completed")[] } };
  const [open, accounts, newAccounts, saves, savers, posts, teams, pendingStories, opps, post, listed, savedRows, postRows, acceptedRows, userRows] = await Promise.all([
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
    prisma.opportunity.findMany({ where: { isPublished: true, status: { not: "archived" }, deadline: { gt: first } }, select: { createdAt: true, deadline: true } }),
    prisma.savedOpportunity.findMany({ where: { createdAt: { gt: first } }, select: { userId: true, createdAt: true } }),
    prisma.blogPost.findMany({ where: { status: "published", publishedAt: { gt: first } }, select: { publishedAt: true } }),
    prisma.teamApplication.findMany({ where: { status: "accepted" }, select: { callId: true, updatedAt: true }, orderBy: { updatedAt: "asc" } }),
    prisma.user.findMany({ where: { deletedAt: null, createdAt: { gt: first } }, select: { createdAt: true } }),
  ]);
  const savesPerWeek = weeks.map((w) => { const r = savedRows.filter((x) => x.createdAt > w.from && x.createdAt <= w.to); return r.length ? Math.round((r.length / new Set(r.map((x) => x.userId)).size) * 10) / 10 : 0; });
  const firstAccepted = [...new Map([...acceptedRows].reverse().map((x) => [x.callId, x.updatedAt])).values()];
  return NextResponse.json({
    ok: true,
    goals: [
      { label: "Open opportunities", value: open, target: 40, weeks: weeks.map((w) => listed.filter((o) => o.createdAt <= w.to && o.deadline > w.to).length), weekNote: "open at the end of each week" },
      { label: "Saves per person who saved, last 30 days", value: savers.length ? Math.round((saves / savers.length) * 10) / 10 : 0, target: 2, weeks: savesPerWeek, weekNote: "saves per person, each week" },
      { label: "Articles published, last 30 days", value: posts, target: 2, weeks: countPerWeek(postRows.map((x) => x.publishedAt!), weeks), weekNote: "published each week" },
      { label: "Team posts that got a member (all time)", value: teams, target: 10, weeks: countPerWeek(firstAccepted, weeks), weekNote: "first member accepted, each week" },
      { label: "New accounts, last 30 days", value: newAccounts, note: `${accounts} accounts in total`, weeks: countPerWeek(userRows.map((x) => x.createdAt), weeks), weekNote: "new each week" },
    ],
    pendingStories,
    digest: digestText(pickOpportunities(opps, now), post, siteBase()),
  });
});
