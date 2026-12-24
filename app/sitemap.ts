import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { publishNewArticles } from "@/lib/blog-publish";
import { eventHref } from "@/lib/event-links";
import { absoluteUrl } from "@/lib/site";

// Built on request, so a new article or listing shows up without a deploy.
export const dynamic = "force-dynamic";

const PAGES = ["/", "/opportunities", "/competitions", "/research", "/blog", "/cerita", "/pkm", "/events", "/partners", "/explore", "/panduan", "/itb", "/himpunan", "/about", "/gallery", "/links"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await publishNewArticles();
  // A database error throws on purpose: a failed request makes search engines retry, a short sitemap makes them forget pages.
  const [posts, events, listings] = await Promise.all([
    prisma.blogPost.findMany({ where: { status: "published" }, select: { slug: true, updatedAt: true }, orderBy: { publishedAt: "desc" } }),
    prisma.event.findMany({ where: { status: { not: "archived" } }, select: { slug: true, type: true } }),
    prisma.opportunity.findMany({
      where: { isPublished: true, deadline: { gt: new Date() }, status: { notIn: ["archived", "completed"] } },
      select: { slug: true, type: true },
      orderBy: { deadline: "asc" },
      take: 5000,
    }),
  ]);
  const entry = (path: string, lastModified?: Date) => ({ url: absoluteUrl(path), ...(lastModified ? { lastModified } : {}) });
  const all = [
    ...PAGES.map((p) => entry(p)),
    ...posts.map((p) => entry(`/blog/${p.slug}`, p.updatedAt)),
    ...events.map((e) => entry(eventHref(e))),
    ...listings.map((o) => entry(`/${o.type === "competition" ? "competitions" : "opportunities"}/${o.slug}`)),
  ];
  return [...new Map(all.map((x) => [x.url, x])).values()];
}
