import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/seo/JsonLd";
import { absoluteUrl } from "@/lib/site";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { closingThisWeek } from "@/lib/competition-data";
import { latestPartnerPosts } from "@/lib/partners";
import { SERIES, eventHref, eventWhen, seriesOf } from "@/lib/event-links";
import { COMPETITION_CATEGORIES } from "@/lib/competitions";
import CompetitionCard from "@/components/hub/CompetitionCard";
import PartnerCard from "@/components/hub/PartnerCard";
import CampusSilhouette from "@/components/hub/CampusSilhouette";
import EventCountdown from "@/components/hub/EventCountdown";
import ForYouCard from "@/components/hub/ForYouCard";
import { HeroMark, HeroWords } from "@/components/hub/HeroIntro";
import VideoInline from "@/components/hub/VideoInline";
import OppRail, { type RailItem } from "@/components/discovery/OppRail";
import { getClosingSoonByType } from "@/lib/rails";
import CampusLinks from "@/components/hub/CampusLinks";
import Blank from "@/components/hub/Blank";
import Reveal from "@/components/portal/Reveal";
import { btnSecondary } from "@/components/hub/buttons";
import { ScrollHero, ScrollSpine } from "@/components/motion/ScrollFx";
import { ScrollStory, type Chapter } from "@/components/motion/ScrollStory";
import StackCards, { type StackItem } from "@/components/motion/StackCards";
import FactDeck from "@/components/itb/FactDeck";
import { FACTS } from "@/lib/itb-facts";
import { HIMPUNAN } from "@/lib/himpunan";
import JourneyPath from "@/components/motion/JourneyPath";
import LoadFailed from "@/components/hub/LoadFailed";
import { attempt } from "@/lib/attempt";
import FeatureShowcase from "@/components/hub/FeatureShowcase";
import BlogCard from "@/components/portal/BlogCard";
import { publishNewArticles } from "@/lib/blog-publish";
import { listPosts } from "@/lib/blog";
import SeriesBand from "@/components/blog/SeriesBand";
import { BOOTCAMP_SERIES, bootcampRunning, getSeriesParts } from "@/lib/blog-series";
import { T } from "@/lib/text";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "GSIC Hub ITB: Scholarships, Competitions and Student Research",
  alternates: { canonical: "/" },
};

function Head({ title, href, cta }: { title: string; href?: string; cta?: string }) {
  return (
    <Reveal className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h2>
      </div>
      {href && <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800">{cta ?? "See all"} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
    </Reveal>
  );
}

export default async function HomePage() {
  const now = new Date();
  const openScholarshipWhere = { type: "scholarship" as const, isPublished: true, status: { notIn: ["archived", "completed"] as ("archived" | "completed")[] }, deadline: { gt: now } };
  const [closing, scholarships, posts, events, stats] = await Promise.all([
    closingThisWeek(6, now).catch(() => []),
    prisma.opportunity.findMany({ where: openScholarshipWhere, select: { id: true, slug: true, title: true, organizer: true, deadline: true, fundingType: true, country: true }, orderBy: { deadline: "asc" }, take: 6 }).catch(() => []),
    latestPartnerPosts(6).catch(() => []),
    prisma.event.findMany({ where: { status: { not: "archived" } }, orderBy: [{ comingSoon: "desc" }, { startDate: "asc" }], take: 6 }).catch(() => []),
    Promise.all([
      prisma.opportunity.count({ where: openScholarshipWhere }),
      prisma.opportunity.count({ where: { type: "competition", isPublished: true, deadline: { gt: now } } }),
      prisma.teamCall.count({ where: { status: "open", hiddenAt: null, deadline: { gt: now } } }),
      prisma.user.count({ where: { deletedAt: null } }),
    ]).catch(() => [0, 0, 0, 0]),
  ]);
  const [openScholarships, openComps, openPosts, members] = stats;
  const rail = (t: "scholarship" | "competition" | "research" | null) => attempt<RailItem[]>(getClosingSoonByType(t, 8), []);
  const [soonR, scholarR, compR, researchR] = await Promise.all([rail(null), rail("scholarship"), rail("competition"), rail("research")]);
  const railsFailed = soonR.failed && scholarR.failed && compR.failed && researchR.failed;
  const soon = soonR.data;
  const openResearch = await prisma.opportunity.count({ where: { type: "research", isPublished: true, deadline: { gt: now } } }).catch(() => 0);
  // The Bootcamp article series is shown only while the Bootcamp is running.
  const seriesParts = (await bootcampRunning(now).catch(() => false)) ? await getSeriesParts(BOOTCAMP_SERIES).catch(() => []) : [];

  await publishNewArticles();
  const latest = await listPosts({ variants: new Map() }).then((r) => r.posts.slice(0, 3)).catch(() => []);

  const totalOpen = openScholarships + openComps + openResearch;
  const daysTo = (d: Date) => Math.ceil((d.getTime() - now.getTime()) / 86_400_000);
  const forYou = [
    ...scholarships.map((o) => ({ href: `/opportunities/${o.slug}`, title: o.title, org: o.organizer, kind: "scholarship", category: null, days: daysTo(o.deadline) })),
    ...closing.map((c) => ({ href: `/competitions/${c.slug}`, title: c.title, org: c.organizer, kind: "competition", category: c.category, days: daysTo(c.deadline) })),
  ].sort((a, b) => a.days - b.days);
  // Next event with a fixed start time (TBA and coming-soon events have none).
  const nextEvent = events.filter((e) => !e.comingSoon && !e.dateLabel && e.startDate && e.startDate > now).sort((a, b) => a.startDate!.getTime() - b.startDate!.getTime())[0];
  const cats = [
    { id: "scholarship", short: "Scholarships", label: "Funding for tuition and living costs", href: "/opportunities?type=scholarship" },
    ...COMPETITION_CATEGORIES.filter((c) => c.id !== "other").slice(0, 11).map((c) => ({ id: c.id, short: c.short, label: c.label, href: `/competitions?cat=${c.id}` })),
  ];

  const chapters: Chapter[] = [
    { kicker: "Discover", title: "Start with what closes next.", body: "Scholarships, competitions and research calls in one place, with the deadline up front so nothing sneaks past you.", stat: { value: totalOpen, label: "open right now" }, items: soon.slice(0, 3).map((o) => o.title), href: "/explore", cta: "Discover" },
    { kicker: "Prepare", title: "Turn a deadline into a short to-do list.", body: "Save an opportunity, tick off its documents and get a reminder 7 days and 1 day before it closes.", stat: { value: SERIES.length, label: "GSIC programs to learn with" }, items: [...SERIES, "Document checklist"], href: "/blog", cta: "Read the guides" },
    { kicker: "Team up", title: "Your teammate is already on campus.", body: "Post the role you need or answer someone else's post. The analyst, designer or engineer you are looking for is probably one faculty away.", stat: { value: openPosts, label: "partner posts open" }, items: posts.slice(0, 3).map((p) => p.title), href: "/partners", cta: "Find a partner" },
    { kicker: "Submit", title: "Send it before the last night.", body: "Track each application from Saved to Submitted, so you always know what is left.", stat: { value: closing.length, label: "competitions closing this week" }, items: closing.slice(0, 3).map((c) => c.title), href: "/dashboard", cta: "Open your tracker" },
    { kicker: "Win", title: "Then help the next person.", body: "Share what you learned with the community. The Hub grows every time someone passes a tip or a listing on.", stat: { value: members, label: "members on the Hub" }, items: ["Join the GSIC Hub group", "Share and save opportunities", "Track your progress in Rapor"], href: "/about", cta: "About GSIC" },
  ];

  const stack: StackItem[] = [
    { kicker: "Scholarships", title: "Someone is paying for this. Why not for you?", body: "Funding for tuition, living costs and exchange, sorted by the day it closes.", href: "/opportunities?type=scholarship", cta: "See open scholarships", tone: "navy", figure: { value: openScholarships, label: "open right now" }, chips: scholarR.data.slice(0, 3).map((o) => o.title) },
    { kicker: "Competitions", title: "Pick one. Start before you feel ready.", body: "Case, business plan, hackathon and paper competitions, with the people looking for teammates on the same page.", href: "/competitions", cta: "Browse competitions", tone: "mint", figure: { value: openComps, label: "taking entries" }, chips: compR.data.slice(0, 3).map((o) => o.title) },
    { kicker: "Programs", title: "Build it with people from other majors.", body: "The Sandbox puts one problem in front of a mixed room. The PKM Bootcamp takes an idea to a proposal.", href: "/events", cta: "See GSIC programs", tone: "cream", chips: events.slice(0, 3).map((e) => e.title) },
    { kicker: "PKM", title: "Write a proposal that gets funded.", body: "Schemes, the four-episode bootcamp and a reference timeline, in plain language.", href: "/pkm", cta: "Read the PKM guide", tone: "brand", chips: ["Choose a scheme", "Write the proposal", "Submit and defend"] },
    { kicker: "Blog", title: "Read something your lecturer would cite.", body: "Long articles on learning, research, policy and campus life, every claim with its source.", href: "/blog", cta: "Open the blog", tone: "white", chips: latest.map((p) => p.title) },
  ];
  // Changes once a day, the same on server and browser.
  const factOfDay = Math.floor((now.getTime() + 7 * 3_600_000) / 86_400_000) % FACTS.length;

  return (
    <main>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "Organization", "@id": absoluteUrl("/#org"), name: "GSIC Hub", alternateName: ["GSIC Research Hub", "Ganesha Students Innovation Center"], url: absoluteUrl("/"), logo: absoluteUrl("/icons/icon-512.png") },
          { "@type": "WebSite", name: "GSIC Hub", url: absoluteUrl("/"), publisher: { "@id": absoluteUrl("/#org") } },
        ],
      }} />
      {/* HERO: what this is, how much is open, one thing to press. All three fit a 390 x 844 screen. */}
      <ScrollHero className="hero relative overflow-hidden bg-navy text-white" bg={<>
        <div className="bp-grid-dark absolute inset-0" aria-hidden="true" />
        <CampusSilhouette draw className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto w-full max-w-[1500px] text-brand-400/50 [--draw-delay:.2s]" strokeWidth={1.2} />
      </>}>
        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 sm:pb-36 sm:pt-14 lg:px-8 lg:pt-20">
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="hidden sm:block"><HeroMark size={64} /></span>
            <p className="text-sm font-semibold leading-snug text-mint">GSIC Research Hub, Institut Teknologi Bandung</p>
          </div>
          <h1 className="mt-4 max-w-5xl font-display text-[2.6rem] font-bold leading-[0.98] tracking-[-0.03em] sm:mt-7 sm:text-7xl lg:text-[5.2rem]">
            <HeroWords text="Find the opportunity" /><br /><HeroWords text="made for you." startIndex={3} className="text-mint" />
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:mt-7 sm:text-lg">Scholarships, competitions and student research programs for ITB students, sorted by the day they close.</p>
          <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-3 sm:mt-8">
            {totalOpen > 0 && <p className="flex items-end gap-3"><span className="tnum font-display text-6xl font-bold leading-[0.85] tracking-tight text-mint">{totalOpen}</span><span className="text-sm leading-snug text-slate-200"><span className="block font-semibold text-white">open right now</span>{openScholarships} scholarships, {openComps} competitions, {openResearch} research</span></p>}
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link href="/explore" className="press inline-flex h-14 w-full items-center justify-center gap-2 rounded-lg bg-mint px-7 text-base font-semibold text-navy hover:bg-mint-300 sm:w-auto">Find my opportunity <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
            <Link href="/research" className="inline-flex min-h-11 items-center text-sm font-semibold text-slate-200 underline decoration-white/30 underline-offset-4 hover:text-mint">New to research? Start here</Link>
          </div>
          {nextEvent?.startDate && <EventCountdown title={nextEvent.title} href={eventHref(nextEvent)} startIso={nextEvent.startDate.toISOString()} />}
        </div>
      </ScrollHero>
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {railsFailed ? <LoadFailed what="Opportunities" className="my-8" still={[{ href: "/blog", label: "Blog" }, { href: "/research", label: "Research path" }]} /> : (
          <>
            <OppRail title="Don't let these slip" href="/explore" cta="Explore all" items={soon} empty="Nothing is closing right now. New listings are added as they are checked." />
            <OppRail title="Scholarships" href="/opportunities?type=scholarship" cta="All scholarships" items={scholarR.data} empty="No open scholarships right now. Browse the directory for the ones that return every year." />
            <OppRail title="Competitions" href="/competitions" cta="All competitions" items={compR.data} empty="No open competitions right now. Know one that is missing? Submit it from the competitions page." />
            <OppRail title="Research" href="/research" cta="Start your research path" items={researchR.data} empty="No research calls are open right now. The research path shows what to prepare first." />
          </>
        )}
      </div>
      <ForYouCard items={forYou} />

      {/* Cards that stack as you scroll, on every screen size. */}
      <section aria-labelledby="stack-h" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 id="stack-h" className="mb-8 max-w-2xl text-balance font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">Five ways to spend this semester</h2>
        <StackCards items={stack} label="Five ways to spend this semester" />
      </section>

      <FactDeck start={factOfDay} />
      <FeatureShowcase />

      {/* BLOG: invite people to read */}
      {latest.length > 0 && (
        <section aria-labelledby="baca" className="bg-slate-50 px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="label-mono text-brand-700">{T.home.blog}</p>
                <h2 id="baca" className="mt-1.5 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">{T.home.blogTitle}</h2>
              </div>
              <Link href="/blog" className="press inline-flex h-11 items-center gap-2 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700">{T.home.allArticles} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              <Link href="/cerita" className="press inline-flex h-11 items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-ink-2 hover:border-brand-400">{T.home.stories}</Link>
            </div>
            <div tabIndex={0} role="group" aria-labelledby="baca" className="rail -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 sm:grid-cols-2 lg:grid-cols-3">{latest.map((p, i) => <Reveal key={p.id} index={i} className="w-[82%] shrink-0 snap-start sm:h-full sm:w-auto"><BlogCard post={p} /></Reveal>)}</div>
          </div>
        </section>
      )}

      {/* Pinned from 1024 px up. Smaller screens swipe through the same five steps. */}
      <div className="lg:hidden"><JourneyPath chapters={chapters} /></div>
      <div className="hidden lg:block"><ScrollStory chapters={chapters} /></div>

      <VideoInline videoId="tMVDaB8SY6c" title={T.home.videoTitle} />

      {seriesParts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
          <SeriesBand series={BOOTCAMP_SERIES} parts={seriesParts} heading="PKM Bootcamp reading list" />
        </section>
      )}

      <ScrollSpine>
      {/* BROWSE: by type, then everything else around it */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Head title="So, what are you into?" />
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-300 bg-slate-300 sm:grid-cols-3 lg:grid-cols-4">
          {cats.map((c, i) => (
            <li key={c.id} className="bg-white">
              <Reveal index={i} className="h-full"><Link href={c.href} className="tile flex h-full min-h-16 flex-col justify-center border border-transparent px-4 py-3 sm:min-h-24 sm:p-5">
                <span className="block font-display text-lg font-bold tracking-tight sm:text-2xl">{c.short}</span><span className="mt-0.5 hidden text-sm opacity-70 sm:block">{c.label}</span>
              </Link></Reveal>
            </li>
          ))}
        </ul>
      </section>

      {/* PARTNERS */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <Head title="Find your people" href="/partners" />
        {posts.length ? (
          <ul tabIndex={0} aria-label="Open partner posts" className="rail -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">{posts.map((p, i) => <li key={p.id} className="w-[82%] shrink-0 snap-start sm:w-auto"><Reveal index={i} className="h-full"><PartnerCard p={p} /></Reveal></li>)}</ul>
        ) : (
          <Blank title="No partner posts yet" hint="Need a financial modeler or a UI designer? Say which competition and which role."><Link href="/partners/new" className={btnSecondary}>Post what you need</Link></Blank>
        )}
      </section>

      </ScrollSpine>

      {/* PROGRAMS: dark panels */}
      <section className="-mb-20 bg-navy pb-20 text-white">
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div><p className="label-mono text-mint">GSIC programs</p><h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-4xl">Come hang out with GSIC</h2></div>
            <Link href="/events" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-mint hover:text-mint-300">All programs <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {SERIES.map((s, n) => {
              const list = events.filter((e) => seriesOf(e) === s);
              return (
                <Reveal key={s} index={n} className="h-full"><article className="corner relative h-full border border-white/15 p-6 text-white">
                  <div className="flex items-center justify-between"><span className="label-mono text-slate-400">Program {String(n + 1).padStart(2, "0")}</span><span className="label-mono rounded bg-cream px-1.5 py-0.5 text-navy">{list.every((e) => e.comingSoon) ? "Coming soon" : "Open"}</span></div>
                  <h3 className="mt-6 font-display text-3xl font-bold tracking-tight">{s}</h3>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-slate-300">{s === SERIES[0] ? "Weeks of mentoring from idea to a funded PKM proposal, with reviewers who have been there." : "Hands-on sessions to build, test and pitch ideas with people from other majors."}</p>
                  <ul className="mt-6 space-y-2">
                    {list.map((e) => (
                      <li key={e.id}>
                        <Link href={eventHref(e)} className="group flex items-center justify-between gap-3 border border-white/10 px-3.5 py-3 hover:border-mint/60">
                          <span className="min-w-0"><span className="block truncate text-sm font-semibold">{e.title}</span><span className="block text-xs text-slate-400">{eventWhen(e)}</span></span>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-mint" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </article></Reveal>
              );
            })}
          </div>
          <p className="mt-8 text-sm text-slate-300"><Link href="/himpunan" className="inline-flex min-h-11 items-center font-semibold text-mint underline underline-offset-4">{HIMPUNAN.length} himpunan at ITB</Link>, <Link href="/rapor" className="inline-flex min-h-11 items-center font-semibold text-mint underline underline-offset-4">your Rapor</Link> and <Link href="/gallery" className="inline-flex min-h-11 items-center font-semibold text-mint underline underline-offset-4">photos from past sessions</Link>.</p>
          <div className="mt-4"><CampusLinks /></div>
        </div>
      </section>
    </main>
  );
}
