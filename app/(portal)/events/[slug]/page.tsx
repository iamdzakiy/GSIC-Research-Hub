import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin, Users, Video } from "lucide-react";
import { prisma } from "@/lib/prisma";
import JsonLd from "@/components/seo/JsonLd";
import { absoluteUrl } from "@/lib/site";
import { eventHref, eventTime, eventWhen } from "@/lib/event-links";
import { BackLink } from "@/components/motion/ViewTransitions";
import EventRegister from "@/components/events/EventRegister";
import Materi from "@/components/events/Materi";
import { BOOTCAMP_EVENT_SLUG, SANDBOX_EVENT_SLUG, SANDBOX_SERIES } from "@/lib/blog-series";
import CampusSilhouette from "@/components/hub/CampusSilhouette";
import { seriesOf } from "@/lib/event-links";
import { T } from "@/lib/text";
import PageGuide from "@/components/hub/PageGuide";

export const dynamic = "force-dynamic";
type Props = { params: { slug: string } };

const MODE: Record<string, string> = { online: T.event.online, onsite: T.event.onsite, hybrid: T.event.hybrid };
interface Mod { id?: string; title: string; description?: string; dateLabel?: string; durationHours?: number }
interface Spk { id?: string; name: string; roleTitle?: string; institution?: string }

const load = (slug: string) =>
  prisma.event.findFirst({ where: { OR: [{ slug }, { id: slug }] } });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await load(decodeURIComponent(params.slug)).catch(() => null);
  return e ? { title: `${e.title} · GSIC Hub`, description: e.shortDescription, alternates: { canonical: eventHref(e) } } : { title: "Event not found · GSIC Hub" };
}

export default async function EventPage({ params }: Props) {
  const e = await load(decodeURIComponent(params.slug));
  if (!e) notFound();

  const modules = (Array.isArray(e.modules) ? e.modules : []) as unknown as Mod[];
  const speakers = (Array.isArray(e.speakers) ? e.speakers : []) as unknown as Spk[];
  const now = new Date();
  if (e.comingSoon) return <ComingSoon e={e} />;
  const seatsLeft = Math.max(0, (e.maxParticipants ?? 0) - e.currentParticipants);
  const exact = !e.dateLabel && !!e.startDate && !!e.endDate;
  const closed =
    !e.registrationOpen ? T.event.notOpen :
    e.status === "completed" || e.status === "archived" ? T.event.over :
    !e.registrationDeadline || now > e.registrationDeadline ? T.event.closed : null;
  const isCompleted = e.status === "completed";

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* Only events with a confirmed date: search engines reject an event without one. */}
      {exact && (
        <JsonLd data={{
          "@context": "https://schema.org", "@type": "Event", name: e.title, description: e.shortDescription, url: absoluteUrl(eventHref(e)),
          startDate: e.startDate!.toISOString(), endDate: e.endDate!.toISOString(), eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: `https://schema.org/${e.mode === "online" ? "Online" : e.mode === "onsite" ? "Offline" : "Mixed"}EventAttendanceMode`,
          location: e.mode === "online" ? { "@type": "VirtualLocation", url: absoluteUrl(eventHref(e)) } : { "@type": "Place", name: e.location || "Institut Teknologi Bandung", address: "Bandung, Indonesia" },
          organizer: { "@type": "Organization", name: "GSIC Hub", url: absoluteUrl("/") },
          image: [absoluteUrl("/opengraph-image")],
        }} />
      )}
      <BackLink href="/events" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-700"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> {T.event.all}</BackLink>

      <header className="mt-5">
        <span className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-semibold capitalize text-brand-700">{e.type}</span>
        <h1 data-vt-page="" style={{ viewTransitionName: "vt-title" }} className="mt-3 font-heading text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{e.title}</h1>
        <p className="mt-2 max-w-2xl text-base text-slate-600" lang="id">{e.shortDescription}</p>
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-700">
          <li className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-slate-400" aria-hidden="true" />{eventWhen(e)}{exact && e.startDate && e.endDate && `, ${eventTime(e.startDate)} to ${eventTime(e.endDate)} WIB`}</li>
          {e.location && <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />{e.location}</li>}
          <li className="flex items-center gap-2"><Video className="h-4 w-4 text-slate-400" aria-hidden="true" />{MODE[e.mode] ?? e.mode}</li>
          <li className="flex items-center gap-2"><Users className="h-4 w-4 text-slate-400" aria-hidden="true" />{seatsLeft} of {e.maxParticipants ?? 0} seats left</li>
        </ul>
      </header>
      <PageGuide id="acara" quiet className="mt-6" />

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-10">
          <section aria-labelledby="tentang">
            <h2 id="tentang" className="font-heading text-lg font-bold text-slate-900">{T.event.about}</h2>
            <p className="mt-3 whitespace-pre-line text-[15px] leading-7 text-slate-700">{e.description}</p>
          </section>

          {modules.length > 0 && (
            <section aria-labelledby="agenda">
              <h2 id="agenda" className="font-heading text-lg font-bold text-slate-900">{e.type === "bootcamp" ? "Episode" : T.event.agenda}</h2>
              <ol className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                {modules.map((m, i) => (
                  <li key={m.id ?? i} className="flex gap-4 px-5 py-4">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">{i + 1}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">{m.title}</p>
                      {m.description && <p className="mt-0.5 text-sm text-slate-600">{m.description}</p>}
                      {(m.dateLabel || m.durationHours) ? <p className="mt-1 text-xs text-slate-500">{[m.dateLabel, m.durationHours ? `${m.durationHours} hours` : ""].filter(Boolean).join(" · ")}</p> : null}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {speakers.length > 0 && (
            <section aria-labelledby="panelis">
              <h2 id="panelis" className="font-heading text-lg font-bold text-slate-900">{T.event.speakers}</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {speakers.map((s, i) => (
                  <li key={s.id ?? i} className="rounded-xl border border-slate-200 bg-white px-5 py-4">
                    <p className="text-sm font-semibold text-slate-900">{s.name}</p>
                    <p className="text-sm text-slate-600">{[s.roleTitle, s.institution].filter(Boolean).join(" · ")}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {e.slug === BOOTCAMP_EVENT_SLUG && <Materi />}
          {e.slug === SANDBOX_EVENT_SLUG && <Materi series={SANDBOX_SERIES} title={T.sandboxReading.title} intro={T.sandboxReading.intro} />}

          {(e.hasPreTest || e.hasPostTest) && (
            <section aria-labelledby="tes">
              <h2 id="tes" className="font-heading text-lg font-bold text-slate-900">{T.event.tests}</h2>
              {e.preTestExplanation && <p className="mt-3 text-[15px] leading-7 text-slate-700">{e.preTestExplanation}</p>}
              {e.postTestExplanation && <p className="mt-2 text-[15px] leading-7 text-slate-700">{e.postTestExplanation}</p>}
            </section>
          )}
        </div>

        <aside className="self-start lg:sticky lg:top-24">
          <EventRegister
            event={{ id: e.id, slug: e.slug ?? e.id, type: e.type, title: e.title, mode: e.mode }}
            closedReason={isCompleted ? null : closed}
            full={seatsLeft === 0}
            completed={isCompleted ? { recap: e.recap } : null}
            when={exact && e.startDate && e.endDate ? { startIso: new Date(e.startDate).toISOString(), endIso: new Date(e.endDate).toISOString(), location: e.location || "" } : null}
          />
        </aside>
      </div>
    </main>
  );
}

type Ev = NonNullable<Awaited<ReturnType<typeof load>>>;

/** Calm placeholder while a program has no confirmed details: what it is, and "Notify me". */
async function ComingSoon({ e }: { e: Ev }) {
  return (
    <main>
      <section className="relative overflow-hidden border-b border-slate-200 bg-navy text-white">
        <div className="bp-grid-dark bp-fade absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-5xl px-4 pb-0 pt-10 sm:px-6">
          <BackLink href="/events" className="inline-flex items-center gap-1.5 text-sm font-medium text-white/70 hover:text-white"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> {T.event.all}</BackLink>
          <p className="label-mono mt-8 text-mint">{seriesOf(e)} · {T.event.soon}</p>
          <h1 data-vt-page="" style={{ viewTransitionName: "vt-title" }} className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight sm:text-5xl">{e.title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/75">{e.shortDescription}</p>
          <CampusSilhouette draw className="mt-10 text-mint/60" strokeWidth={1.4} />
        </div>
      </section>
      <PageGuide id="acara" quiet className="mx-auto max-w-5xl px-4 pt-6 sm:px-6" />
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_20rem]">
        <section aria-labelledby="tentang">
          <h2 id="tentang" className="font-display text-xl font-bold text-ink">{T.event.aboutProgram}</h2>
          <p className="mt-3 whitespace-pre-line text-[15px] leading-7 text-ink-2">{e.description}</p>
          <dl className="mt-8 grid gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-3">
            {[[T.event.schedule, e.dateLabel || T.event.tba], [T.event.place, T.event.tba], [T.event.seats, T.event.tba]].map(([k, v]) => (
              <div key={k} className="bg-white px-4 py-3"><dt className="label-mono text-ink-3">{k}</dt><dd className="mt-1 text-sm font-medium text-ink-2">{v}</dd></div>
            ))}
          </dl>
          {e.slug === BOOTCAMP_EVENT_SLUG && <div className="mt-10"><Materi tone="ink" /></div>}
        </section>
        <aside className="self-start lg:sticky lg:top-24">
          <EventRegister event={{ id: e.id, slug: e.slug ?? e.id, type: e.type, title: e.title, mode: e.mode, comingSoon: true }} closedReason={null} />
        </aside>
      </div>
    </main>
  );
}
