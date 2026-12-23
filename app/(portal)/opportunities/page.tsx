import SwipeLink from "@/components/hub/SwipeLink";
import { redirect } from "next/navigation";
import PageHero from "@/components/hub/PageHero";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import ListingCard from "@/components/portal/ListingCard";
import FilterSidebar from "@/components/portal/FilterSidebar";
import SearchBox from "@/components/portal/SearchBox";
import SortSelect from "@/components/portal/SortSelect";
import Pagination from "@/components/portal/Pagination";
import OpportunitiesEmpty from "@/components/portal/OpportunitiesEmpty";
import QuickFit from "@/components/portal/QuickFit";
import SaveSearchButton from "@/components/discovery/SaveSearchButton";
import { parseFilters, toQueryString } from "@/lib/opportunity-query";
import { getTypeCounts, queryOpportunities } from "@/lib/opportunities";
import ClosedSwitch from "@/components/portal/ClosedSwitch";
import LoadFailed from "@/components/hub/LoadFailed";
import { attempt } from "@/lib/attempt";
import TypeTabs from "@/components/portal/TypeTabs";
import { TYPE_CONFIG, isOppType } from "@/lib/opportunity-config";
import PageGuide from "@/components/hub/PageGuide";

export function generateMetadata({ searchParams }: { searchParams: SP }): Metadata {
  const type = typeof searchParams.type === "string" && isOppType(searchParams.type) ? searchParams.type : "";
  return {
    title: "Opportunities: Scholarships, Competitions and Research Grants · GSIC Hub",
    description: "A directory of scholarships, competitions and research grants for ITB students. Filter by level, type and benefit.",
    alternates: { canonical: type ? `/opportunities?type=${type}` : "/opportunities" },
  };
}

// Status is derived from `now`, so never serve a build-time snapshot.
export const dynamic = "force-dynamic";

type SP = Record<string, string | string[] | undefined>;

export default async function OpportunitiesPage({ searchParams }: { searchParams: SP }) {
  if (searchParams.type === "competition") redirect("/competitions");
  const filters = parseFilters(searchParams);
  const [{ data: result, failed }, counts] = await Promise.all([
    attempt(queryOpportunities(filters), { items: [], total: 0, closedCount: 0, page: 1, pageCount: 1, facets: { type: {}, scope: {}, level: {}, benefit: {}, funding: {}, mode: {}, status: {} } }),
    getTypeCounts().catch(() => ({ all: 0, byType: {} as Record<string, number> })),
  ]);
  const { page: _page, ...rest } = filters;
  const baseQuery = toQueryString(rest);
  const activeType = filters.type.length === 1 ? filters.type[0]! : "";
  const { type: _type, ...withoutType } = rest;
  const tabQuery = toQueryString(withoutType);
  const heading = activeType && isOppType(activeType) ? TYPE_CONFIG[activeType] : null;

  return (
    <>
      <PageHero compact kicker="Opportunities" title={<>{heading ? heading.plural : <>Open <span className="outline-cream">doors</span></>}</>}>
        {heading ? heading.blurb : "Scholarships, competitions, research grants and careers selected by GSIC."} Closed ones are hidden until you ask for them.
      </PageHero>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageGuide id="peluang" className="mb-8" />

      <Suspense>
        <div className="mb-8"><TypeTabs active={activeType} query={tabQuery} counts={counts} /></div>
        <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
          <FilterSidebar filters={filters} facets={result.facets} total={result.total} />

          <section aria-label="Opportunity list" className="min-w-0 lg:col-start-2 lg:row-start-1">
            <div className="flex flex-col gap-3 sm:flex-row">
              <SearchBox label="Search opportunities" placeholder="Search scholarships, competitions, organizers…" value={filters.q} />
              <SortSelect value={filters.sort} />
            </div>
            <QuickFit />
            <div className="mt-3"><SwipeLink deck={activeType && isOppType(activeType) ? activeType : "all"} /></div>
            <SaveSearchButton />
            {failed ? <LoadFailed what="Opportunities" className="mt-6" still={[{ href: "/blog", label: "Blog" }, { href: "/research", label: "Research path" }]} /> : <>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4">
              <p className="text-sm text-slate-500" aria-live="polite"><span className="tnum font-semibold text-slate-900">{result.total}</span> {result.total === 1 ? "opportunity" : "opportunities"}</p>
              <ClosedSwitch on={filters.closed || filters.status.includes("closed")} count={result.closedCount} />
            </div>

            <div className="mt-4 space-y-4">
              {result.items.length === 0 ? (
                <OpportunitiesEmpty filters={filters} closed={result.closedCount} />
              ) : (
                result.items.map((item) => <ListingCard key={item.id} item={item} />)
              )}
            </div>

            <Pagination page={result.page} pageCount={result.pageCount} basePath="/opportunities" query={baseQuery} />
            </>}
          </section>
        </div>
      </Suspense>
    </main>
    </>
  );
}
