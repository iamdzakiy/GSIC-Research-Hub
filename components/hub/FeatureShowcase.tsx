// "What can I do here?" on the home page: every feature, one line on why it matters, one tap to try it.
import Link from "next/link";
import { ArrowUpRight, Bell, BookOpen, CalendarDays, Compass, FlaskConical, GalleryHorizontalEnd, ListChecks, UserSearch, Users } from "lucide-react";
import Reveal from "@/components/portal/Reveal";
import { T } from "@/lib/text";

const FEATURES = [
  { Icon: Compass, href: "/explore", ...T.features.explore },
  { Icon: GalleryHorizontalEnd, href: "/swipe", ...T.features.swipe },
  { Icon: Bell, href: "/opportunities", ...T.features.save },
  { Icon: ListChecks, href: "/dashboard", ...T.features.track },
  { Icon: Users, href: "/partners", ...T.features.team },
  { Icon: UserSearch, href: "/members", ...T.features.members },
  { Icon: FlaskConical, href: "/research", ...T.features.research },
  { Icon: BookOpen, href: "/blog", ...T.features.blog },
  { Icon: CalendarDays, href: "/events", ...T.features.events },
];

export default function FeatureShowcase() {
  return (
    <section aria-labelledby="fitur" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <p className="label-mono text-brand-700">{T.features.kicker}</p>
      <h2 id="fitur" className="mt-1.5 max-w-2xl font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">{T.features.title}</h2>
      <Link href="/panduan" className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand-700 underline">{T.features.guide}</Link>
      <ul tabIndex={0} aria-labelledby="fitur" className="rail -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 sm:grid-cols-2 mt-8 lg:grid-cols-4">
        {FEATURES.map(({ Icon, title, body, cta, href }, i) => (
          <li key={title} className="w-[72%] shrink-0 snap-start sm:w-auto">
            <Reveal index={i} className="h-full">
              <Link href={href} className="press group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition-[transform,box-shadow,border-color] duration-[var(--dur-base)] hover:-translate-y-1 hover:border-brand-400 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy text-mint transition-transform duration-[var(--dur-base)] group-hover:-rotate-6 group-hover:scale-110"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <span className="mt-4 font-display text-lg font-bold tracking-tight text-ink">{title}</span>
                <span className="mt-1.5 text-sm leading-6 text-ink-2">{body}</span>
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-brand-700">{cta} <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" /></span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
