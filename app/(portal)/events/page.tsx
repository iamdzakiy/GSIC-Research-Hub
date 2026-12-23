import SwipeLink from "@/components/hub/SwipeLink";
import type { Metadata } from "next";
import { TransitionLink } from "@/components/motion/ViewTransitions";
import LoadFailed from "@/components/hub/LoadFailed";
import { attempt } from "@/lib/attempt";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SERIES, eventHref, eventWhen, seriesOf } from "@/lib/event-links";
import PageHero from "@/components/hub/PageHero";
import Blank from "@/components/hub/Blank";
import { T } from "@/lib/text";
import PageGuide from "@/components/hub/PageGuide";

export const metadata: Metadata = { alternates: { canonical: "/events" },
  title: "GSIC Programs · GSIC Hub",
  description: "GSIC PKM Bootcamp and The Sandbox Series.",
};
export const dynamic = "force-dynamic";

const BLURB: Record<string, string> = {
  "GSIC PKM Bootcamp": T.event.bootcampBlurb,
  "The Sandbox Series": T.event.sandboxBlurb,
};

export default async function EventsIndexPage() {
  const { data: events, failed } = await attempt(prisma.event.findMany({ where: { status: { not: "archived" } }, orderBy: [{ comingSoon: "asc" }, { startDate: "asc" }, { createdAt: "asc" }] }), []);
  const groups = SERIES.map((name) => ({ name, items: events.filter((e) => seriesOf(e) === name) })).filter((g) => g.items.length);

  return (
    <main>
      <PageHero kicker="GSIC Programs" title={<>Programs run <span className="outline-cream">by GSIC</span></>}>
        Open a program that is not out yet and press &ldquo;{T.event.notifyMe}&rdquo; to get an email when registration opens.
      </PageHero>
      <PageGuide id="acara" className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8" />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {failed && <LoadFailed what="Programs" still={[{ href: "/research", label: "Research path" }, { href: "/pkm", label: "PKM guide" }]} />}
        {!failed && groups.length === 0 && <Blank title="No programs yet" hint="GSIC programs appear here as soon as they are announced." />}
        {groups.length > 0 && <SwipeLink deck="event" />}
        {groups.map((g) => (
          <section key={g.name} aria-labelledby={g.name}>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3">
              <h2 id={g.name} className="font-display text-2xl font-bold tracking-tight text-ink">{g.name}</h2>
              <p className="text-sm text-ink-3">{BLURB[g.name]}</p>
            </div>
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {g.items.map((e) => (
                <li key={e.id} data-vt-card>
                  <TransitionLink href={eventHref(e)} className="lift group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                    <span className={`label-mono w-fit rounded px-1.5 py-0.5 ${e.comingSoon ? "bg-cream-100 text-cream-700" : "bg-mint-50 text-mint-800"}`}>{e.comingSoon ? (e.dateLabel ? `${T.event.soon} · ${e.dateLabel}` : T.event.soon) : eventWhen(e)}</span>
                    <h3 data-vt="title" className="mt-3 font-display text-lg font-semibold leading-snug text-ink">{e.title}</h3>
                    <p className="mt-1.5 line-clamp-3 flex-1 text-sm leading-6 text-ink-3">{e.shortDescription}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">{e.comingSoon ? T.event.notifyMe : T.event.open} <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" /></span>
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
