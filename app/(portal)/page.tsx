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
import VideoPopup from "@/components/hub/VideoPopup";
import CampusLinks from "@/components/hub/CampusLinks";
import DeadlineTicker from "@/components/hub/DeadlineTicker";
import DayPlate from "@/components/hub/DayPlate";
import { categoryLabel } from "@/lib/competitions";
import Blank from "@/components/hub/Blank";
import CountUp from "@/components/portal/CountUp";
import Reveal from "@/components/portal/Reveal";
import { btnPrimary, btnSecondary } from "@/components/hub/buttons";
import { ScrollHero, ScrollMarquee, ScrollSpine } from "@/components/motion/ScrollFx";
import { ScrollStory, StackCards } from "@/components/motion/ScrollStory";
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
  // The Bootcamp article series is shown only while the Bootcamp is running.
  const seriesParts = (await bootcampRunning(now).catch(() => false)) ? await getSeriesParts(BOOTCAMP_SERIES).catch(() => []) : [];

  const daysTo = (d: Date) => Math.ceil((d.getTime() - now.getTime()) / 86_400_000);
  // Scholarships lead the ticker, then competitions, soonest first within each.
  const ticker = [
    ...scholarships.map((o) => ({ slug: o.slug, href: `/opportunities/${o.slug}`, title: o.title, days: daysTo(o.deadline), cat: "Scholarship" })),
    ...closing.map((c) => ({ slug: c.slug, href: `/competitions/${c.slug}`, title: c.title, days: daysTo(c.deadline), cat: c.category ? categoryLabel(c.category) : undefined })),
  ];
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
      <VideoPopup videoUrl="https://youtu.be/tMVDaB8SY6c" title="Rekaman Sandbox: Pulau Energi Terbarukan" />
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
          <h1 className="mt-7 max-w-5xl font-display text-[2.9rem] font-bold leading-[0.95] tracking-[-0.03em] sm:text-7xl lg:text-[5.6rem]">
            <HeroWords text="Find the" /><HeroWords text="scholarship." startIndex={2} className="text-mint" /><br /><HeroWords text="Find the" startIndex={3} /><HeroWords text="competition." startIndex={5} className="text-mint" /><br /><HeroWords text="Find the" startIndex={6} /><HeroWords text="team." startIndex={8} className="outline-cream" />
          </h1>
          <div className="logo-line hero-line mt-8 w-40" aria-hidden="true" />
          <p className="hero-late mt-7 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">Scholarships first, then every competition, grant and PKM that ITB students can join, all sorted by the day they close. Then meet the teammate you have been missing. Hei, let's get you started.</p>
          <div className="hero-late mt-9 flex flex-wrap items-center gap-3">
            <Link href="/opportunities?type=scholarship" className="press inline-flex h-12 items-center gap-2 rounded-lg bg-mint px-6 text-sm font-semibold text-navy hover:bg-mint-300">Browse scholarships <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            <Link href="/competitions" className="press inline-flex h-12 items-center gap-2 rounded-lg border border-white/25 px-6 text-sm font-semibold text-white hover:border-mint hover:text-mint">See competitions</Link>
            <Link href="/partners" className="press inline-flex h-12 items-center gap-2 rounded-lg border border-white/25 px-6 text-sm font-semibold text-white hover:border-mint hover:text-mint">Find a partner</Link>
          </div>
          {nextEvent?.startDate && <EventCountdown title={nextEvent.title} href={eventHref(nextEvent)} startIso={nextEvent.startDate.toISOString()} />}
        </div>
      </ScrollHero>
      <DeadlineTicker items={ticker} />
      <ForYouCard items={forYou} />

      {/* NUMBERS */}
      <section className="border-b border-slate-200 bg-white">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-slate-200 px-0 sm:grid-cols-4 sm:divide-y-0 sm:px-6 lg:px-8">
          {[[openScholarships, "scholarships open"], [openComps, "competitions open"], [openPosts, "partner posts"], [members, "members"]].map(([n, l]) => (
            <div key={l as string} className="px-4 py-5 sm:px-8 sm:py-9">
              <dd className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl"><CountUp value={n as number} /></dd>
              <dt className="label-mono mt-2 text-ink-3">{l}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* SCHOLARSHIPS: first thing after the numbers */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <Head kicker="Scholarships" title="Funding that is open right now" href="/opportunities?type=scholarship" cta="All scholarships" />
        {scholarships.length ? (
          <ol className="divide-y divide-slate-300 border-y border-slate-300">
            {scholarships.map((o, i) => (
              <li key={o.id}>
                <Reveal index={i}><Link href={`/opportunities/${o.slug}`} className="group grid grid-cols-[2rem_1fr_auto] items-center gap-4 py-5 transition-colors hover:bg-white sm:grid-cols-[3rem_1fr_9rem_auto] sm:px-3">
                  <span className="tnum label-mono text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-display text-lg font-semibold tracking-tight text-ink group-hover:text-brand-700 sm:text-xl">{o.title}</span>
                    <span className="block truncate text-sm text-ink-3">{o.organizer}{o.country ? ` · ${o.country}` : ""}</span>
                  </span>
                  <span className="label-mono hidden text-ink-2 sm:block">{o.fundingType ? o.fundingType.replace(/_/g, " ") : "Scholarship"}</span>
                  <DayPlate deadline={o.deadline} />
                </Link></Reveal>
              </li>
            ))}
          </ol>
        ) : (
          <Blank title="No open scholarships right now" hint="New ones land often. Peek at the full directory in the meantime."><Link href="/opportunities?type=scholarship" className={btnSecondary}>Browse the directory</Link></Blank>
        )}
      </section>

      <ScrollStory chapters={[
        { kicker: "Fund", title: "Money should never be why you skip a good opportunity.", body: "Scholarships for tuition, living costs and study abroad, with the deadlines up front so nothing sneaks past you.", stat: { value: openScholarships, label: "scholarships open now" }, items: scholarships.slice(0, 3).map((o) => o.title), href: "/opportunities?type=scholarship", cta: "Explore scholarships" },
        { kicker: "Compete", title: "Every competition, sorted by the day it closes.", body: "BCC, BPC, case competitions, hackathons and PKM in one list, so the deadline you almost missed is the first thing you see.", stat: { value: openComps, label: "competitions open now" }, items: closing.slice(0, 3).map((c) => c.title), href: "/competitions", cta: "Browse competitions" },
        { kicker: "Team", title: "Your dream teammate is already on campus.", body: "Post the role you need or answer someone else's post. The analyst, designer or engineer you are looking for is probably one faculty away.", stat: { value: openPosts, label: "partner posts open" }, items: posts.slice(0, 3).map((p) => p.title), href: "/partners", cta: "Find a partner" },
        { kicker: "Grow", title: "Learn it from people who have been there.", body: "The PKM Bootcamp takes an idea to a fundable proposal. The Sandbox puts people from different majors on one problem.", stat: { value: SERIES.length, label: "GSIC programs" }, items: [...SERIES], href: "/events", cta: "See programs" },
        { kicker: "Belong", title: "A community that has your back.", body: "Members from every faculty share openings, wins and lessons learned. Hop into the group and you will hear it first.", stat: { value: members, label: "members on the Hub" }, items: ["Join the GSIC Hub group", "Share and save opportunities", "Track your progress in Rapor"], href: "/about", cta: "About GSIC" },
      ]} />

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

      {/* CLOSING: ledger rows, not cards */}
      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Head kicker="Closing soon" title="Heads up: these close soon" href="/competitions" cta="All competitions" />
          {closing.length ? (
            <ol className="divide-y divide-slate-300 border-y border-slate-300">
              {closing.map((c, i) => (
                <li key={c.id}>
                  <Reveal index={i}><Link href={`/competitions/${c.slug}`} className="group grid grid-cols-[2rem_1fr_auto] items-center gap-4 py-5 transition-colors hover:bg-white sm:grid-cols-[3rem_1fr_9rem_auto] sm:px-3">
                    <span className="tnum label-mono text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                    <span className="min-w-0">
                      <span className="block truncate font-display text-lg font-semibold tracking-tight text-ink group-hover:text-brand-700 sm:text-xl">{c.title}</span>
                      <span className="block truncate text-sm text-ink-3">{c.organizer}{c.theme ? ` · ${c.theme}` : ""}</span>
                    </span>
                    <span className="label-mono hidden text-ink-2 sm:block">{c.category ? categoryLabel(c.category) : "Competition"}</span>
                    <DayPlate deadline={c.deadline} />
                  </Link></Reveal>
                </li>
              ))}
            </ol>
          ) : (
            <Blank title="No open competitions right now" hint="New ones are added every week. Know one that is missing?"><Link href="/competitions/submit" className={btnSecondary}>Submit a competition</Link></Blank>
          )}
        </div>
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

      <div className="overflow-hidden bg-white"><ScrollMarquee words={["Find the scholarship", "Find the competition", "Find the team", "Build with ITB"]} /></div>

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
