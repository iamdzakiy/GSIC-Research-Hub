import Link from "next/link";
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
import OppRail from "@/components/discovery/OppRail";
import { getClosingSoonByType } from "@/lib/rails";
import CampusLinks from "@/components/hub/CampusLinks";
import Blank from "@/components/hub/Blank";
import Reveal from "@/components/portal/Reveal";
import { btnSecondary } from "@/components/hub/buttons";
import { ScrollHero, ScrollSpine } from "@/components/motion/ScrollFx";
import { ScrollStory, StackCards } from "@/components/motion/ScrollStory";
import FeatureShowcase from "@/components/hub/FeatureShowcase";
import BlogCard from "@/components/portal/BlogCard";
import { publishNewArticles } from "@/lib/blog-publish";
import { listPosts } from "@/lib/blog";
import SeriesBand from "@/components/blog/SeriesBand";
import { BOOTCAMP_SERIES, bootcampRunning, getSeriesParts } from "@/lib/blog-series";

export const dynamic = "force-dynamic";

function Head({ kicker, title, href, cta }: { kicker: string; title: string; href?: string; cta?: string }) {
  return (
    <Reveal className="mb-6 flex items-end justify-between gap-4">
      <div>
        <p className="label-mono text-brand-700">{kicker}</p>
        <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h2>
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
  const rail = (t: "scholarship" | "competition" | "research" | null) => getClosingSoonByType(t, 8).catch(() => []);
  const [soon, scholarRail, compRail, researchRail] = await Promise.all([rail(null), rail("scholarship"), rail("competition"), rail("research")]);
  const openResearch = await prisma.opportunity.count({ where: { type: "research", isPublished: true, deadline: { gt: now } } }).catch(() => 0);
  // The Bootcamp article series is shown only while the Bootcamp is running.
  const seriesParts = (await bootcampRunning(now).catch(() => false)) ? await getSeriesParts(BOOTCAMP_SERIES).catch(() => []) : [];

  await publishNewArticles();
  const latest = await listPosts({ variants: new Map() }).then((r) => r.posts.slice(0, 3)).catch(() => []);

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

  return (
    <>
      {/* HERO: navy, blueprint, one huge statement */}
      <ScrollHero className="hero relative overflow-hidden bg-navy text-white" bg={<>
        <div className="bp-grid-dark absolute inset-0" aria-hidden="true" />
        <CampusSilhouette draw className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto w-full max-w-[1500px] text-brand-400/50 [--draw-delay:1.5s]" strokeWidth={1.2} />
      </>}>
        <div className="relative mx-auto max-w-7xl px-4 pb-28 pt-14 sm:px-6 sm:pb-36 lg:px-8 lg:pt-20">
          <div className="flex items-center gap-4">
            <HeroMark size={64} />
            <p className="label-mono hero-late text-mint">GSIC Research Hub<br />Institut Teknologi Bandung</p>
          </div>
          <h1 className="mt-7 max-w-5xl font-display text-[2.6rem] font-bold leading-[0.98] tracking-[-0.03em] sm:text-7xl lg:text-[5.2rem]">
            <HeroWords text="Find the opportunity" /><br /><HeroWords text="made for you." startIndex={3} className="text-mint" />
          </h1>
          <div className="logo-line hero-line mt-8 w-40" aria-hidden="true" />
          <p className="hero-late mt-7 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">Scholarships, competitions and student research programs for ITB students, sorted by the day they close. Then find the teammates to do it with.</p>
          <div className="hero-late mt-9 flex flex-wrap items-center gap-3">
            <Link href="/explore" className="press inline-flex h-12 items-center gap-2 rounded-lg bg-mint px-6 text-sm font-semibold text-navy hover:bg-mint-300">Find my opportunity <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            <Link href="/research" className="press inline-flex h-12 items-center gap-2 rounded-lg border border-white/25 px-6 text-sm font-semibold text-white hover:border-mint hover:text-mint">Explore research</Link>
          </div>
          <p className="hero-late label-mono mt-6 text-slate-300"><span className="tnum text-mint">{openScholarships}</span> scholarships · <span className="tnum text-mint">{openComps}</span> competitions · <span className="tnum text-mint">{openResearch}</span> research calls open now</p>
          {nextEvent?.startDate && <EventCountdown title={nextEvent.title} href={eventHref(nextEvent)} startIso={nextEvent.startDate.toISOString()} />}
        </div>
      </ScrollHero>
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <OppRail kicker="Closing soon" title="Don't let these slip" href="/explore" cta="Explore all" items={soon} empty="Nothing is closing right now. New listings are added as they are checked." />
        <OppRail kicker="Door 01" title="Scholarships" href="/opportunities?type=scholarship" cta="All scholarships" items={scholarRail} empty="No open scholarships right now. Browse the directory for the ones that return every year." />
        <OppRail kicker="Door 02" title="Competitions" href="/competitions" cta="All competitions" items={compRail} empty="No open competitions right now. Know one that is missing? Submit it from the competitions page." />
        <OppRail kicker="Door 03" title="Research" href="/research" cta="Start your research path" items={researchRail} empty="No research calls are open right now. The research path shows what to prepare first." />
      </div>
      <ForYouCard items={forYou} />
      <FeatureShowcase />

      {/* BLOG: invite people to read */}
      {latest.length > 0 && (
        <section lang="id" aria-labelledby="baca" className="bg-slate-50 px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="label-mono text-brand-700">Blog GSIC</p>
                <h2 id="baca" className="mt-1.5 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Baca singkat, satu cara baru buat belajar.</h2>
              </div>
              <Link href="/blog" className="press inline-flex h-11 items-center gap-2 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700">Baca semua artikel <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              <Link href="/cerita" className="press inline-flex h-11 items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-ink-2 hover:border-brand-400">Cerita Lolos</Link>
            </div>
            <div tabIndex={0} role="group" aria-labelledby="baca" className="rail -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 sm:grid-cols-2 lg:grid-cols-3">{latest.map((p, i) => <Reveal key={p.id} index={i} className="w-[82%] shrink-0 snap-start sm:h-full sm:w-auto"><BlogCard post={p} /></Reveal>)}</div>
          </div>
        </section>
      )}

      <ScrollStory chapters={[
        { kicker: "Discover", title: "Start with what closes next.", body: "Scholarships, competitions and research calls in one place, with the deadline up front so nothing sneaks past you.", stat: { value: openScholarships + openComps + openResearch, label: "open right now" }, items: soon.slice(0, 3).map((o) => o.title), href: "/explore", cta: "Discover" },
        { kicker: "Prepare", title: "Turn a deadline into a short to-do list.", body: "Save an opportunity, tick off its documents and get a reminder 7 days and 1 day before it closes.", stat: { value: SERIES.length, label: "GSIC programs to learn with" }, items: [...SERIES, "Document checklist"], href: "/blog", cta: "Read the guides" },
        { kicker: "Team up", title: "Your teammate is already on campus.", body: "Post the role you need or answer someone else's post. The analyst, designer or engineer you are looking for is probably one faculty away.", stat: { value: openPosts, label: "partner posts open" }, items: posts.slice(0, 3).map((p) => p.title), href: "/partners", cta: "Find a partner" },
        { kicker: "Submit", title: "Send it before the last night.", body: "Track each application from Saved to Submitted, so you always know what is left.", stat: { value: closing.length, label: "competitions closing this week" }, items: closing.slice(0, 3).map((c) => c.title), href: "/dashboard", cta: "Open your tracker" },
        { kicker: "Win", title: "Then help the next person.", body: "Share what you learned with the community. The Hub grows every time someone passes a tip or a listing on.", stat: { value: members, label: "members on the Hub" }, items: ["Join the GSIC Hub group", "Share and save opportunities", "Track your progress in Rapor"], href: "/about", cta: "About GSIC" },
      ]} />

      <VideoInline videoId="tMVDaB8SY6c" title="Rekaman Sandbox: Pulau Energi Terbarukan" />

      {seriesParts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
          <SeriesBand series={BOOTCAMP_SERIES} parts={seriesParts} heading="PKM Bootcamp reading list" />
        </section>
      )}

      <ScrollSpine>
      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Head kicker="Browse by type" title="So, what are you into?" />
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-300 bg-slate-300 sm:grid-cols-3 lg:grid-cols-4">
          {cats.map((c, i) => (
            <li key={c.id} className="bg-white">
              <Reveal index={i} className="h-full"><Link href={c.href} className="tile flex h-full min-h-[7.5rem] flex-col justify-between border border-transparent p-5">
                <span className="tile-n tnum label-mono text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                <span><span className="block font-display text-2xl font-bold tracking-tight">{c.short}</span><span className="mt-0.5 block text-sm opacity-70">{c.label}</span></span>
              </Link></Reveal>
            </li>
          ))}
        </ul>
      </section>

      {/* PARTNERS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Head kicker="Seeking Partner" title="Find your people" href="/partners" />
        {posts.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{posts.map((p, i) => <li key={p.id}><Reveal index={i}><PartnerCard p={p} /></Reveal></li>)}</ul>
        ) : (
          <Blank title="No partner posts yet" hint="Need a financial modeler or a UI designer? Say which competition and which role."><Link href="/partners/new" className={btnSecondary}>Post what you need</Link></Blank>
        )}
      </section>

      </ScrollSpine>

      <section className="bg-slate-50 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Head kicker="More on the Hub" title="Everything around the competition" />
          <StackCards items={[
            { kicker: "Scholarships", title: "Scholarships and grants, all in one place.", body: "A friendly directory of scholarships, research grants and more for ITB students. Filter by level, type and benefit, and we will keep the deadlines in your face.", href: "/opportunities", cta: "Open the directory", tone: "navy", chips: ["Scholarships", "Research grants", "Study abroad", "Competitions"] },
            { kicker: "PKM guide", title: "Write a PKM proposal that gets funded.", body: "Schemes, the four-episode bootcamp, proposal coaching and a reference timeline.", href: "/pkm", cta: "Read the PKM guide", tone: "brand", chips: ["Episode 1 · Problem", "Episode 2 · Design", "Episode 3 · Proposal", "Episode 4 · Submit"] },
            { kicker: "Programs", title: "Bootcamp and Sandbox, on the calendar.", body: "Hands-on sessions to build, test and pitch ideas with people from other majors. Register right here.", href: "/events", cta: "See events", tone: "mint", chips: [...SERIES, "Live sessions", "Recordings"] },
            { kicker: "Rapor", title: "See your own progress.", body: "Your progress in each event, in one place, so you know what is done and what is next.", href: "/rapor", cta: "Open your Rapor", tone: "cream", chips: ["Your events", "Assessments"] },
            { kicker: "Gallery", title: "Photos from the sessions.", body: "Moments from GSIC bootcamps, sandboxes and community events.", href: "/gallery", cta: "Open the gallery", tone: "slate", chips: ["Bootcamp", "Sandbox", "Community"] },
          ]} />
        </div>
      </section>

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
          <div className="mt-8"><CampusLinks /></div>
        </div>
      </section>
    </>
  );
}
