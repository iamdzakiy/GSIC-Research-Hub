import type { Metadata } from "next";
import PageHero from "@/components/hub/PageHero";
import Link from "next/link";
import LoadFailed from "@/components/hub/LoadFailed";
import { attempt } from "@/lib/attempt";
import { TransitionLink } from "@/components/motion/ViewTransitions";
import { Suspense } from "react";
import BlogCard from "@/components/portal/BlogCard";
import TagBadge from "@/components/portal/TagBadge";
import SearchBox from "@/components/portal/SearchBox";
import Pagination from "@/components/portal/Pagination";
import EmptyState from "@/components/portal/EmptyState";
import SeriesBand from "@/components/blog/SeriesBand";
import { getTagCounts, listPosts, tagKey } from "@/lib/blog";
import { publishNewArticles } from "@/lib/blog-publish";
import { getSeriesParts } from "@/lib/blog-series";
import { BLOG_SERIES } from "@/lib/validation/blog";
import PageGuide from "@/components/hub/PageGuide";

export const dynamic = "force-dynamic";

type SP = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Search results are not indexed. Topic and later pages are their own addresses. */
export function generateMetadata({ searchParams }: { searchParams: SP }): Metadata {
  const qs = new URLSearchParams();
  const tag = first(searchParams.tag).trim().slice(0, 60);
  const page = parseInt(first(searchParams.page), 10) || 1;
  if (tag) qs.set("tag", tag);
  if (page > 1) qs.set("page", String(page));
  return {
    title: "Blog: Scholarship, Research and Competition Guides · GSIC Hub",
    description: "Research tips, scholarship guides and competition preparation from the GSIC community.",
    alternates: { canonical: qs.size ? `/blog?${qs}` : "/blog" },
    ...(first(searchParams.q) ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function BlogIndexPage({ searchParams }: { searchParams: SP }) {
  const q = first(searchParams.q).trim().slice(0, 100);
  const tagParam = first(searchParams.tag).trim().slice(0, 60);
  const page = Math.max(1, parseInt(first(searchParams.page), 10) || 1);

  await publishNewArticles();
  const { tags, variants } = await getTagCounts().catch(() => ({ tags: [], variants: new Map<string, string[]>() }));
  const activeKey = tagParam ? tagKey(tagParam) : "";
  const { failed, data: { posts, total, page: cur, pageCount } } = await attempt(listPosts({ q, tag: tagParam, page, variants }), { posts: [], total: 0, page: 1, pageCount: 1 });

  // The front page: the newest story large, then one rail per section that has something in it.
  const front = !q && !tagParam && cur === 1;
  const story = front ? posts[0] : undefined;
  const rails = front ? (await Promise.all(BLOG_SERIES.map(async (name) => ({ name, parts: await getSeriesParts(name).catch(() => []) })))).filter((r) => r.parts.length) : [];
  const qs = new URLSearchParams();
  if (q) qs.set("q", q);
  if (tagParam) qs.set("tag", tagParam);

  return (
    <>
      <PageHero compact kicker="Blog" title={<>Notes from the <span className="outline-cream">community</span></>}>Research tips, scholarship guides and competition preparation from the GSIC community.</PageHero>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageGuide id="blog" className="mb-8" />

      {story && (
        <article data-vt-card className="mb-10 grid overflow-hidden rounded-2xl border border-slate-200 bg-white lg:grid-cols-[1.4fr_1fr]">
          {story.coverImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img data-vt="cover" src={story.coverImage} alt="" width={1600} height={900} className="h-full w-full object-cover" />
          )}
          <div className="flex flex-col justify-center p-6 sm:p-8">
            <p className="label-mono text-brand-700">{story.series ?? "Latest"}</p>
            <h2 lang={story.lang} className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl"><TransitionLink href={`/blog/${story.slug}`} className="hover:text-brand-700">{story.title}</TransitionLink></h2>
            {story.excerpt && <p lang={story.lang} className="mt-3 text-sm leading-6 text-ink-2">{story.excerpt}</p>}
          </div>
        </article>
      )}
      {rails.map((r) => <div key={r.name} className="mb-8"><SeriesBand series={r.name} parts={r.parts} heading={r.name} /></div>)}

      <Suspense>
        <SearchBox label="Search articles" placeholder="Search articles or topics…" value={q} />
      </Suspense>

      <nav aria-label="Filter by topic" className="mt-4 flex flex-wrap items-center gap-2">
        <TagBadge tag="All" hash={false} href="/blog" active={!activeKey} />
        {tags.map((t) => (
          <TagBadge key={t.tag} tag={t.tag} count={t.count} href={`/blog?tag=${encodeURIComponent(t.tag)}`} active={tagKey(t.tag) === activeKey} />
        ))}
      </nav>

      <p className="mt-6 text-sm text-slate-500" aria-live="polite">
        {total} {total === 1 ? "article" : "articles"}{tagParam && <> tagged <span className="font-medium text-slate-700">#{tagParam.replace(/^#+/, "")}</span></>}
        {q && <> matching “<span className="font-medium text-slate-700">{q}</span>”</>}
      </p>

      <div className="mt-4">
        {failed ? <LoadFailed what="Articles" still={[{ href: "/pkm", label: "PKM guide" }]} /> : posts.length === 0 ? (
          <EmptyState title="No matching articles" hint="Try other keywords or choose a different topic.">
            <Link href="/blog" className="text-sm font-medium text-brand-700 hover:underline">View all articles</Link>
          </EmptyState>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => <BlogCard key={p.id} post={p} />)}
          </div>
        )}
      </div>

      <Pagination page={cur} pageCount={pageCount} basePath="/blog" query={qs.toString()} />
    </main>
    </>
  );
}
