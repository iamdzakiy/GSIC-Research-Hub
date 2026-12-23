import SwipeLink from "@/components/hub/SwipeLink";
import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/hub/PageHero";
import OppRail, { type RailItem } from "@/components/discovery/OppRail";
import ResearchQuiz from "@/components/discovery/ResearchQuiz";
import Reveal from "@/components/portal/Reveal";
import LoadFailed from "@/components/hub/LoadFailed";
import { attempt } from "@/lib/attempt";
import { prisma } from "@/lib/prisma";
import { openWhere } from "@/lib/rails";
import PageGuide from "@/components/hub/PageGuide";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { alternates: { canonical: "/research" }, title: "Student research · GSIC Hub", description: "Research programs, calls and a path from curiosity to a submitted proposal for ITB students." };

const PATH = [
  { title: "Curious", body: "Read one short guide and write down one thing that puzzles you.", href: "/blog?tag=Riset", cta: "Read a 3-minute guide" },
  { title: "Topic", body: "Answer four questions to see which kind of research suits you.", href: "#quiz", cta: "Try the self-check" },
  { title: "Mentor", body: "Find a senior or a member who has done it before and ask one specific question.", href: "/members", cta: "Find a member" },
  { title: "Team", body: "Say which role you are missing, so the right person can answer.", href: "/partners/new", cta: "Post a team request" },
  { title: "Proposal", body: "Turn the question into a plan with a scope you can finish.", href: "/pkm", cta: "Open the PKM guide" },
  { title: "Submit", body: "Save a call, tick off its documents and send it before the last night.", href: "#calls", cta: "See open calls" },
];

export default async function ResearchPage() {
  const { data: rows, failed } = await attempt(prisma.opportunity.findMany({
    where: { ...openWhere(), type: "research" }, orderBy: { deadline: "asc" }, take: 60,
    select: { slug: true, title: true, organizer: true, deadline: true, summary: true, tags: true },
  }), []);
  const items = rows.map((r): RailItem & { text: string } => ({
    href: `/opportunities/${r.slug}`, title: r.title, org: r.organizer, deadline: r.deadline.toISOString(), tag: "Research",
    text: [r.title, r.organizer, r.summary, ...r.tags].filter(Boolean).join(" "),
  }));
  return (
    <>
      <PageHero compact kicker="Research" title={<>Start small, <span className="outline-cream">then submit</span></>}>
        Nobody starts with a finished proposal. Pick the next step on the path and do only that one today.
      </PageHero>
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <PageGuide id="riset" className="mb-10" />
        <section aria-labelledby="path-h">
          <h2 id="path-h" className="font-display text-2xl font-bold tracking-tight text-ink">From curious to submitted</h2>
          <ol className="relative mt-6 space-y-4 pl-8">
            <span className="path-line left-2.5" aria-hidden="true" />
            {PATH.map((s, i) => (
              <li key={s.title} className="relative">
                <span className="absolute -left-8 top-5 grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-navy text-[11px] font-bold text-white" aria-hidden="true">{i + 1}</span>
                <Reveal index={i}>
                  <div className="lift rounded-xl border border-slate-200 bg-white p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
                    <div><h3 className="font-display text-lg font-semibold text-ink">{s.title}</h3><p className="mt-1 text-sm leading-6 text-ink-2">{s.body}</p></div>
                    <Link href={s.href} className="press mt-3 inline-flex h-10 shrink-0 items-center rounded-lg border border-slate-300 px-4 text-sm font-semibold text-ink hover:border-brand-600 sm:mt-0">{s.cta}</Link>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>
        <section id="quiz" aria-labelledby="quiz-h" className="scroll-mt-24 pt-12">
          <h2 id="quiz-h" className="mb-4 font-display text-2xl font-bold tracking-tight text-ink">Which research fits you?</h2>
          <ResearchQuiz items={items} />
        </section>
        <div id="calls" className="scroll-mt-24 pt-4">
          <SwipeLink deck="research" />
          {failed ? <LoadFailed what="Research calls" /> : <OppRail title="Open research calls" href="/opportunities?type=research" cta="All research" items={items.slice(0, 12)} empty="No research calls are open right now. Save the search on the opportunities page and we will e-mail you when one is added." />}
        </div>
        <p className="text-sm text-ink-3">Running a program that belongs here? Tell GSIC through <Link href="/about" className="font-semibold text-brand-700">the about page</Link>.</p>
      </main>
    </>
  );
}
