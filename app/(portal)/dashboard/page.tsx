"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, FlaskConical, GraduationCap, Settings, Target } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { INTERESTS, PREFERRED_ROLES, labelOf, roleIds } from "@/lib/profile-options";
import dynamic from "next/dynamic";
import DraftsBlock from "@/components/portal/dashboard/DraftsBlock";
import { NimBanner } from "@/components/portal/NimGate";
import OnboardingWizard from "@/components/journey/OnboardingWizard";
import JourneyGuide from "@/components/journey/JourneyGuide";
import HomeHooks from "@/components/portal/dashboard/HomeHooks";
import MyEvents from "@/components/portal/dashboard/MyEvents";
import JourneyStepper from "@/components/portal/dashboard/JourneyStepper";
import GalleryMarquee, { type GalleryEntry } from "@/components/portal/GalleryMarquee";
import CountUp from "@/components/portal/CountUp";
import Reveal from "@/components/portal/Reveal";
import { apiFetch } from "@/lib/apiFetch";
import { getDisplayStatus, daysLeft, formatDate, STATUS_LABEL } from "@/lib/opportunity-status";
import { typeLabel } from "@/lib/opportunity-config";
import type { RaporEvent, RaporSummary } from "@/lib/scoring";
import { cn } from "@/lib/cn";
import OppRail, { closesIn } from "@/components/discovery/OppRail";
import { useSaved } from "@/lib/useSaved";
import { detailHref, forYou, nextStep } from "@/lib/dashboard";
import { profileProgress } from "@/lib/journey";
import { STAGES } from "@/lib/tracker";
import PageGuide from "@/components/hub/PageGuide";

const RaporView = dynamic(() => import("@/components/portal/rapor/RaporView"), { ssr: false, loading: () => <div className="h-40 animate-pulse rounded-xl bg-white" /> });

interface Opp { id: string; slug: string; title: string; organizer: string; type: string; deadline: string; openDate: string | null; status: string; levels: string[]; fieldsOfStudy: string[] }
const TABS = [["ringkasan", "Overview"], ["beasiswa", "Scholarships"], ["riset", "Research"], ["rapor", "Report card"], ["peluang", "Opportunities"], ["galeri", "Gallery"]] as const;
const SECTIONS = [
  { type: "scholarship", title: "Scholarships for you", href: "/opportunities?type=scholarship", cta: "All scholarships", empty: "No open scholarship fits your profile right now. Save a search to be told when one is added." },
  { type: "research", title: "Research for you", href: "/research", cta: "Research path", empty: "No research call is open right now. The research path shows what to prepare first." },
  { type: "competition", title: "Competitions for you", href: "/competitions", cta: "All competitions", empty: "No open competition fits right now." },
] as const;
type Tab = (typeof TABS)[number][0];

export default function DashboardPage() {
  const { user, userProfile, loading } = useAuth();
  const [tab, setTab] = useState<Tab>("ringkasan");
  const [rapor, setRapor] = useState<{ events: RaporEvent[]; summary: RaporSummary } | null>(null);
  const [opps, setOpps] = useState<Opp[]>([]);
  const [gallery, setGallery] = useState<GalleryEntry[]>([]);
  const [loadErr, setLoadErr] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const [checked, setChecked] = useState(false);
  const [teamRequest, setTeamRequest] = useState<{ id: string; title: string; count: number } | null>(null);
  const { list: saved } = useSaved();
  useEffect(() => { try { setWelcome(new URLSearchParams(window.location.search).get("welcome") === "1"); } catch { /* ignore */ } }, []);

  useEffect(() => {
    if (!user) return;
    let live = true;
    (async () => {
      const [r, o, g, t] = await Promise.allSettled([apiFetch("/api/rapor"), fetch("/api/opportunities?pageSize=100"), fetch("/api/gallery"), apiFetch("/api/teams/applications")]);
      if (!live) return;
      if (r.status === "fulfilled" && r.value.ok) setRapor(await r.value.json()); else setLoadErr(true);
      if (o.status === "fulfilled" && o.value.ok) setOpps(((await o.value.json()).opportunities ?? []) as Opp[]);
      if (g.status === "fulfilled" && g.value.ok) setGallery(((await g.value.json()).items ?? []) as GalleryEntry[]);
      if (t.status === "fulfilled" && t.value.ok) {
        const calls = ((await t.value.json()).calls ?? []) as { id: string; title: string; status: string; applications: { status: string }[] }[];
        const waiting = calls.filter((c) => c.status === "open").map((c) => ({ id: c.id, title: c.title, count: c.applications.filter((a) => a.status === "pending").length })).sort((x, y) => y.count - x.count)[0];
        if (waiting?.count) setTeamRequest(waiting);
      }
      setChecked(true);
    })();
    return () => { live = false; };
  }, [user]);

  const live = useMemo(() => {
    const now = new Date();
    return opps.map((o) => ({ ...o, display: getDisplayStatus({ deadline: new Date(o.deadline), openDate: o.openDate ? new Date(o.openDate) : null, status: o.status }, now) }))
      .filter((o) => o.display === "open" || o.display === "closing").sort((a, b) => +new Date(a.deadline) - +new Date(b.deadline));
  }, [opps]);

  if (loading) return <div className="mx-auto min-h-screen max-w-6xl px-4 py-10"><div className="h-40 animate-pulse rounded-2xl bg-white" /></div>;
  if (!user) {
    return (
      <section className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 text-center">
        <h1 className="font-display text-2xl font-extrabold text-slate-900">Sign in to open your dashboard</h1>
        <p className="mt-2 text-sm text-slate-600">Track your events, pre-test and post-test report cards, and open opportunities.</p>
        <Link href="/auth?mode=signin&next=/dashboard" className="mt-5 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Sign in</Link>
      </section>
    );
  }

  const name = userProfile?.name || user.email?.split("@")[0] || "Participant";
  const s = rapor?.summary;
  const next = rapor?.events.filter((e) => e.stage !== "completed").slice(0, 3) ?? [];
  const matches = SECTIONS.flatMap((x) => forYou(live, x.type, userProfile ?? {}).filter((m) => m.why && !saved.some((v) => v.slug === m.item.slug)).slice(0, 1));
  const step = nextStep({ teamRequest, match: matches[0] ?? null, saved, pendingPost: rapor?.events.find((e) => e.stage === "pre_done")?.title ?? null, profilePct: profileProgress(userProfile).pct });
  const rail = (sec: (typeof SECTIONS)[number]) => (
    <OppRail key={sec.type} title={sec.title} href={sec.href} cta={sec.cta} empty={sec.empty}
      items={forYou(live, sec.type, userProfile ?? {}).slice(0, 8).map(({ item: o, why }) => ({ href: detailHref(o.type, o.slug), title: o.title, org: why ?? o.organizer, deadline: o.deadline, tag: typeLabel(o.type) }))} />
  );

  return (
    <>
      <header className="relative overflow-hidden bg-navy text-white">
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-8 sm:px-6">
          <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-brand-600 font-display text-2xl font-extrabold">
            {userProfile?.avatarUrl ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={userProfile.avatarUrl} alt="" className="h-full w-full object-cover" /> : name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-mint">Dashboard</p>
            <h1 className="truncate font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Hello, {name}</h1>
            <p className="truncate text-sm text-slate-300">{[userProfile?.major, userProfile?.faculty].filter(Boolean).join(" · ") || "Complete your profile to get better matches"}</p>
            <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Profile tags">
              {roleIds(userProfile?.preferredRole).map((r) => <li key={r} className="rounded-full bg-mint px-2.5 py-0.5 text-xs font-semibold text-navy">{labelOf(PREFERRED_ROLES, r)}</li>)}
              {(userProfile?.interests ?? []).slice(0, 4).map((id) => <li key={id} className="rounded-full border border-white/20 px-2.5 py-0.5 text-xs text-slate-200">{INTERESTS.find((i) => i.id === id)?.label ?? id}</li>)}
            </ul>
          </div>
          <Link href="/settings" className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3.5 py-2 text-sm font-semibold hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint"><Settings className="h-4 w-4" aria-hidden="true" /> Edit profile</Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <PageGuide id="dashboard" quiet />
        {loadErr && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">Some data could not be loaded. Reload the page if this keeps happening.</p>}

        {!checked ? <div className="h-[8.5rem] animate-pulse rounded-2xl bg-brand-50 sm:h-28" aria-busy="true" /> : (
        <section aria-labelledby="next-h" className="flex flex-col gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="label-mono text-brand-700">Next best step</p>
            <h2 id="next-h" className="mt-1 font-display text-xl font-bold text-ink">{step.title}</h2>
            <p className="mt-1 text-sm text-ink-2">{step.body}</p>
          </div>
          <Link href={step.href} className="press inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700">{step.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </section>
        )}

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { l: "Open scholarships", v: live.filter((o) => o.type === "scholarship").length, suf: "", I: GraduationCap },
            { l: "Open research calls", v: live.filter((o) => o.type === "research").length, suf: "", I: FlaskConical },
            { l: "Events joined", v: s?.events ?? 0, suf: "", I: CalendarDays },
            { l: "Open opportunities", v: live.length, suf: "", I: Target },
          ].map(({ l, v, suf, I }, i) => (
            <Reveal key={l} delay={i * 0.05}>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700"><I className="h-5 w-5" aria-hidden="true" /></span>
                <div><p className="font-display text-2xl font-extrabold text-slate-900"><CountUp value={v} suffix={suf} /></p><p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">{l}</p></div>
              </div>
            </Reveal>
          ))}
        </div>

        <div role="tablist" aria-label="Dashboard sections" className="flex gap-1 overflow-x-auto border-b border-slate-200">
          {TABS.map(([id, label]) => (
            <button key={id} role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={`panel-${id}`} onClick={() => setTab(id)}
              className={cn("-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600", tab === id ? "border-brand-600 text-brand-700" : "border-transparent text-slate-500 hover:text-slate-800")}>{label}</button>
          ))}
        </div>

        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
          {tab === "ringkasan" && (
            <div className="space-y-4">
              <OnboardingWizard welcome={welcome} />
              <section aria-labelledby="saved-h">
                <h2 id="saved-h" className="font-display text-lg font-bold text-slate-900">My saved</h2>
                {saved.length === 0 ? (
                  <p className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">Nothing saved yet. <Link href="/explore" className="font-semibold text-brand-700">Explore opportunities</Link> and tap the bookmark.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                    {[...saved].sort((x, y) => +new Date(x.deadline) - +new Date(y.deadline)).slice(0, 8).map((o) => (
                      <li key={o.id}><Link href={detailHref(o.type, o.slug)} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50">
                        <span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-900">{o.title}</span><span className="block text-xs text-slate-500">{o.deadline ? closesIn(o.deadline) : ""}</span></span>
                        <span className="shrink-0 rounded-md bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">{STAGES.find(([id]) => id === o.stage)?.[1] ?? "Saved"}</span>
                      </Link></li>
                    ))}
                  </ul>
                )}
              </section>
              <div>{SECTIONS.map(rail)}</div>
              <MyEvents />
              <h2 className="font-display text-lg font-bold text-slate-900">Your progress</h2>
              {!rapor ? <div className="h-32 animate-pulse rounded-xl bg-white" /> : rapor.events.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                  <p className="font-semibold text-slate-900">No events yet</p>
                  <p className="mt-1 text-sm text-slate-500">Register for a GSIC event to start building your report card.</p>
                  <Link href="/events/pkm-bootcamp-2027" className="mt-4 inline-flex items-center gap-1 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">View events <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
                </div>
              ) : (next.length ? next : rapor.events.slice(0, 2)).map((e, i) => <Reveal key={e.eventId} delay={i * 0.05}><JourneyStepper ev={e} /></Reveal>)}
              <JourneyGuide profile={userProfile} eventCount={rapor?.events.length ?? 0} welcome={welcome} />
              <NimBanner />
              <DraftsBlock />
              <HomeHooks />
            </div>
          )}
          {tab === "beasiswa" && rail(SECTIONS[0])}
          {tab === "riset" && rail(SECTIONS[1])}
          {tab === "rapor" && <RaporView />}
          {tab === "peluang" && (
            live.length === 0 ? <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No opportunities are open right now.</p> : (
              <div className="grid gap-3 md:grid-cols-2">
                {live.map((o) => (
                  <Link key={o.id} href={detailHref(o.type, o.slug)} className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-brand-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                    <div className="flex items-center justify-between gap-2"><span className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">{typeLabel(o.type)}</span><span className={cn("rounded-md px-2 py-0.5 text-xs font-semibold", o.display === "closing" ? "bg-rose-50 text-rose-700" : "bg-mint-100 text-mint-800")}>{STATUS_LABEL[o.display]}</span></div>
                    <p className="mt-2 text-sm font-semibold text-slate-900">{o.title}</p><p className="text-xs text-slate-500">{o.organizer}</p>
                    <p className="mt-2 text-xs text-slate-600">Deadline {formatDate(o.deadline)}</p>
                  </Link>
                ))}
              </div>
            )
          )}
          {tab === "galeri" && (gallery.length ? <GalleryMarquee items={gallery} /> : <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">The gallery will appear once an admin adds event photos.</p>)}
        </div>
      </main>
    </>
  );
}
