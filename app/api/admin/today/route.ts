import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helper";
import { withErrorHandler } from "@/lib/api-utils";
import { outboxStatus } from "@/lib/outbox";
import { STORY_SERIES } from "@/lib/validation/story";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Counts of everything that waits for an admin decision, and the tab that handles it. */
export const GET = withErrorHandler(async (request: Request) => {
  await requireAdmin(request);
  const now = new Date();
  const [drafts, expired, wrongInfo, teamReports, stories, outbox] = await Promise.all([
    prisma.opportunity.count({ where: { isPublished: false, status: { not: "archived" } } }),
    prisma.opportunity.count({ where: { isPublished: true, status: { not: "archived" }, deadline: { lt: now } } }),
    prisma.listingReport.count({ where: { resolvedAt: null } }),
    prisma.teamCall.count({ where: { reports: { some: {} } } }),
    prisma.blogPost.count({ where: { series: STORY_SERIES, status: "draft" } }),
    outboxStatus(),
  ]);
  return NextResponse.json({
    ok: true,
    queue: [
      { key: "drafts", tab: "tabInbox", count: drafts, label: "Opportunities to review", hint: "Imported or submitted, not yet visible to students." },
      { key: "reports", tab: "tabInbox", count: wrongInfo, label: "Reports of wrong information", hint: "Students flagged a published listing." },
      { key: "expired", tab: "tabInbox", count: expired, label: "Published after their deadline", hint: "Archive them, or move the date if it was extended." },
      { key: "stories", tab: "tabBlog", count: stories, label: "Student stories to review", hint: "Read, then publish them to the blog." },
      { key: "team", tab: "tabSync", count: teamReports, label: "Reported team posts", hint: "Keep the post or hide it." },
      { key: "email", tab: "tabSync", count: outbox.failed, label: "Emails or sheet rows that failed", hint: "Send them again." },
    ],
  });
});
