import type { Metadata } from "next";
import SwipeDeck from "@/components/hub/SwipeDeck";
import LoadFailed from "@/components/hub/LoadFailed";
import { attempt } from "@/lib/attempt";
import { eventHref, eventWhen } from "@/lib/event-links";
import { detailHref } from "@/lib/dashboard";
import { typeLabel } from "@/lib/opportunity-config";
import { listPartnerPosts } from "@/lib/partners";
import { roleText } from "@/lib/partner-labels";
import { prisma } from "@/lib/prisma";
import { openWhere } from "@/lib/rails";
import { isDeck, type SwipeCard } from "@/lib/swipe";
import { T } from "@/lib/text";
import PageGuide from "@/components/hub/PageGuide";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: true }, title: T.swipe.metaTitle, description: T.swipe.metaDesc };

export default async function SwipePage({ searchParams }: { searchParams: { deck?: string | string[] } }) {
  const now = new Date();
  const [opps, teams, events] = await Promise.all([
    attempt(prisma.opportunity.findMany({
      where: openWhere(now), orderBy: { deadline: "asc" }, take: 150,
      select: { id: true, slug: true, type: true, title: true, organizer: true, summary: true, deadline: true, levels: true, fieldsOfStudy: true, fundingAmount: true },
    }), []),
    attempt(listPartnerPosts({}, 40).then((r) => r.items), []),
    attempt(prisma.event.findMany({
      where: { status: { notIn: ["archived", "completed"] }, OR: [{ comingSoon: true }, { startDate: null }, { startDate: { gt: now } }] }, orderBy: [{ comingSoon: "asc" }, { startDate: "asc" }], take: 20,
      select: { id: true, slug: true, type: true, title: true, shortDescription: true, comingSoon: true, dateLabel: true, startDate: true, endDate: true, registrationDeadline: true, location: true },
    }), []),
  ]);
  const cards: SwipeCard[] = [
    ...opps.data.map((o): SwipeCard => ({
      kind: o.type, id: o.id, href: detailHref(o.type, o.slug), title: o.title, org: o.organizer, badge: typeLabel(o.type),
      chips: [o.fundingAmount, ...o.levels, ...o.fieldsOfStudy.slice(0, 3)].filter((x): x is string => !!x), body: o.summary ?? "",
      deadline: o.deadline.toISOString(), foot: null, levels: o.levels, fieldsOfStudy: o.fieldsOfStudy,
    })),
    ...teams.data.map((p): SwipeCard => ({
      kind: "team", id: p.id, href: `/partners/${p.id}`, title: p.title, org: p.opportunity?.title ?? p.event?.title ?? p.competition,
      badge: p.kind === "looking_for_team" ? T.swipe.lookingTeam : T.swipe.lookingMember, chips: [...p.rolesNeeded.map(roleText), ...p.skillsNeeded.slice(0, 4)], body: p.description,
      deadline: p.deadline.toISOString(), foot: [p.owner.name ?? "Member", p.owner.major].filter(Boolean).join(", "), levels: [], fieldsOfStudy: [],
    })),
    ...events.data.map((e): SwipeCard => ({
      kind: "event", id: e.id, href: eventHref(e), title: e.title, org: eventWhen(e), badge: T.event.program, chips: e.location ? [e.location] : [], body: e.shortDescription,
      deadline: e.comingSoon || !e.registrationDeadline || e.registrationDeadline < now ? null : e.registrationDeadline.toISOString(), foot: null, levels: [], fieldsOfStudy: [],
    })),
  ];
  const failed = [opps, teams, events].filter((r) => r.failed).length;
  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink">{T.swipe.kicker}</h1>
      <p className="mt-1 text-sm text-ink-3">{T.swipe.intro}</p>
      <PageGuide id="swipe" quiet className="mt-4" />
      {failed === 3 ? <LoadFailed what="Cards" className="mt-6" still={[{ href: "/blog", label: "Blog" }, { href: "/pkm", label: "PKM guide" }]} /> : <>
        {failed > 0 && <p role="alert" className="mt-3 text-sm text-warning-800">{T.swipe.loadFailed}</p>}
        <SwipeDeck cards={cards} initial={isDeck(searchParams.deck) ? searchParams.deck : "all"} />
      </>}
    </main>
  );
}
