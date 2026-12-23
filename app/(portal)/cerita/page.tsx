import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/hub/PageHero";
import BlogCard from "@/components/portal/BlogCard";
import Blank from "@/components/hub/Blank";
import { btnPrimary } from "@/components/hub/buttons";
import LoadFailed from "@/components/hub/LoadFailed";
import { attempt } from "@/lib/attempt";
import { prisma } from "@/lib/prisma";
import { STORY_SERIES } from "@/lib/validation/story";
import { T } from "@/lib/text";
import PageGuide from "@/components/hub/PageGuide";

export const metadata: Metadata = { alternates: { canonical: "/cerita" }, title: T.stories.metaTitle, description: T.stories.metaDesc };
export const dynamic = "force-dynamic";

export default async function StoriesPage() {
  const { data: posts, failed } = await attempt(prisma.blogPost.findMany({
    where: { series: STORY_SERIES, status: "published" }, orderBy: { publishedAt: "desc" }, take: 60,
    include: { author: { select: { id: true, name: true, avatarUrl: true } } },
  }), []);
  return (
    <div>
      <PageHero compact kicker={T.home.stories} title={<>From people who <span className="outline-cream">got in</span></>}>{T.stories.intro}</PageHero>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageGuide id="cerita" className="mb-8" />
        <div className="mb-8 flex justify-end"><Link href="/cerita/tulis" className={btnPrimary}>{T.stories.write}</Link></div>
        {failed ? <LoadFailed what="Stories" /> : posts.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{posts.map((p) => <BlogCard key={p.id} post={p} />)}</div>
        ) : (
          <Blank title={T.stories.none} hint={T.stories.noneHint}><Link href="/cerita/tulis" className={btnPrimary}>{T.stories.write}</Link></Blank>
        )}
      </main>
    </div>
  );
}
