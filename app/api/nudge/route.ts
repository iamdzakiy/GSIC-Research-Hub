import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { eventHref, eventWhen } from "@/lib/event-links";
import { getClosingSoonByType, openWhere } from "@/lib/rails";
import type { NudgeData, NudgeItem } from "@/lib/nudges";

export const dynamic = "force-dynamic";

const day = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", timeZone: "Asia/Jakarta" });

/** What the corner card may invite people to: only live listings, real programs and published articles. A part that fails is left out. */
export async function GET() {
  const listing = (type: "scholarship" | "competition") => getClosingSoonByType(type, 4).then((r): NudgeItem[] => r.map((o) => ({ id: o.href, title: o.title, href: o.href, note: `Tutup ${day.format(new Date(o.deadline))}` })));
  const [scholarship, competition, event, post] = await Promise.all([
    listing("scholarship").catch(() => []),
    listing("competition").catch(() => []),
    prisma.event.findMany({ where: { status: { not: "archived" }, OR: [{ comingSoon: true }, { endDate: { gt: openWhere().deadline.gt } }, { startDate: { gt: new Date() } }] }, orderBy: { startDate: "asc" }, take: 3 })
      .then((r): NudgeItem[] => r.map((e) => ({ id: `event:${e.slug}`, title: e.title, href: eventHref(e), note: eventWhen(e) }))).catch(() => []),
    prisma.blogPost.findMany({ where: { status: "published" }, select: { slug: true, title: true, excerpt: true }, orderBy: { publishedAt: "desc" }, take: 12 })
      .then((r): NudgeItem[] => r.map((p) => ({ id: `/blog/${p.slug}`, title: p.title, href: `/blog/${p.slug}`, note: p.excerpt ?? "" }))).catch(() => []),
  ]);
  const body: NudgeData = { scholarship, competition, event, post };
  return NextResponse.json(body, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } });
}
