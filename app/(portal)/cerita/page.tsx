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

export const metadata: Metadata = { title: "Cerita Lolos · GSIC Hub", description: "Cerita mahasiswa yang lolos beasiswa, lomba, dan program riset." };
export const dynamic = "force-dynamic";

export default async function StoriesPage() {
  const { data: posts, failed } = await attempt(prisma.blogPost.findMany({
    where: { series: STORY_SERIES, status: "published" }, orderBy: { publishedAt: "desc" }, take: 60,
    include: { author: { select: { id: true, name: true, avatarUrl: true } } },
  }), []);
  return (
    <div lang="id">
      <PageHero compact kicker="Cerita Lolos" title={<>Dari mereka yang <span className="outline-cream">sudah coba</span></>}>Cerita asli dari anggota GSIC Hub. Setiap cerita dikirim sendiri oleh orangnya dan ditinjau admin sebelum tampil.</PageHero>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex justify-end"><Link href="/cerita/tulis" className={btnPrimary}>Tulis ceritamu</Link></div>
        {failed ? <LoadFailed what="Stories" /> : posts.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{posts.map((p) => <BlogCard key={p.id} post={p} />)}</div>
        ) : (
          <Blank title="Belum ada cerita" hint="Pernah lolos beasiswa, lomba, atau program riset? Jadilah yang pertama berbagi."><Link href="/cerita/tulis" className={btnPrimary}>Tulis ceritamu</Link></Blank>
        )}
      </main>
    </div>
  );
}
