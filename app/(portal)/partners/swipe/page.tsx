import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/hub/PageHero";
import SwipeDeck, { type SwipePost } from "@/components/hub/SwipeDeck";
import { listPartnerPosts } from "@/lib/partners";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Cari tim cepat · GSIC Hub", description: "Geser kartu untuk menjelajah postingan cari tim. Tandai yang menarik, lalu kirim respons." };

export default async function SwipePage() {
  const now = Date.now();
  const { items } = await listPartnerPosts({}, 30).catch(() => ({ items: [] }));
  const posts: SwipePost[] = items.map((p) => ({
    id: p.id, title: p.title, context: p.opportunity?.title ?? p.event?.title ?? p.competition, kind: p.kind as SwipePost["kind"],
    roles: p.rolesNeeded, skills: p.skillsNeeded, description: p.description, owner: p.owner.name ?? "Member", major: p.owner.major,
    days: Math.ceil((p.deadline.getTime() - now) / 86_400_000),
  }));
  return (
    <main>
      <PageHero compact kicker="Seeking Partner" title={<>Cari tim, <span className="outline-cream">geser saja</span></>}>
        Geser kanan untuk yang menarik, kiri untuk lewati. Tombol dan panah keyboard juga bisa. <Link href="/partners" className="underline">Lihat daftar lengkap</Link>
      </PageHero>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><SwipeDeck posts={posts} /></div>
    </main>
  );
}
