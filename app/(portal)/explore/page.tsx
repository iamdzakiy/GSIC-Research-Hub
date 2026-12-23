import SwipeLink from "@/components/hub/SwipeLink";
import Link from "next/link";
import type { Metadata } from "next";
import OppRail, { type RailItem } from "@/components/discovery/OppRail";
import LoadFailed from "@/components/hub/LoadFailed";
import { attempt } from "@/lib/attempt";
import { getClosingSoonByType } from "@/lib/rails";
import PageGuide from "@/components/hub/PageGuide";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { alternates: { canonical: "/explore" }, title: "Explore · GSIC Hub", description: "Scholarships, competitions and research programs for ITB students." };

const SEGMENTS = [
  { id: "scholarship", label: "Scholarships", href: "/opportunities?type=scholarship" },
  { id: "competition", label: "Competitions", href: "/competitions" },
  { id: "research", label: "Research", href: "/research" },
] as const;

export default async function ExplorePage({ searchParams }: { searchParams: { view?: string } }) {
  const active = SEGMENTS.find((s) => s.id === searchParams.view) ?? SEGMENTS[0];
  const { data: items, failed } = await attempt<RailItem[]>(getClosingSoonByType(active.id, 12), []);
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Explore</h1>
      <PageGuide id="explore" className="mt-4" />
      <nav aria-label="Categories" className="mt-4 grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-white p-1 sm:max-w-md">
        {SEGMENTS.map((s) => (
          <Link key={s.id} href={`/explore?view=${s.id}`} scroll={false} aria-current={s.id === active.id ? "page" : undefined}
            className={`rounded-lg px-2 py-2.5 text-center text-sm font-semibold ${s.id === active.id ? "bg-navy text-white" : "text-ink-2 hover:bg-paper"}`}>{s.label}</Link>
        ))}
      </nav>
      <SwipeLink deck={active.id} className="mt-4" />
      {failed ? <LoadFailed what={active.label} className="mt-6" still={[{ href: "/blog", label: "Blog" }, { href: "/pkm", label: "PKM guide" }]} /> : <OppRail title={`${active.label} closing soonest`} href={active.href} cta="See all" items={items} empty="Nothing is open here right now. Check the blog for how to prepare in the meantime." />}
    </main>
  );
}
