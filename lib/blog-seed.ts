// Publishes the articles kept as Markdown in docs/*/blog. Create-or-update by slug; a post an admin edited is left alone.
// Used by scripts/seed-blog-bootcamp.ts and by the admin's "Publish built-in articles" button.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import type { PrismaClient } from "../generated/prisma/client";

const DIRS = ["docs/hub-v3/blog", "docs/v4/blog"].map((d) => join(process.cwd(), d));

interface Seeded { title: string; excerpt: string | null; content: string; tags: string[]; coverImage: string | null; series: string | null; seriesOrder: number | null }
export const hashOf = (p: Seeded): string => createHash("sha256").update(JSON.stringify([p.title, p.excerpt ?? "", p.content, p.tags, p.coverImage ?? "", p.series ?? "", p.seriesOrder ?? null])).digest("hex");

function load(dir: string, file: string): { slug: string; data: Seeded; extra: { byline?: string; checkedAt?: Date }; missing: string[] } {
  const parsed = matter(readFileSync(join(dir, file), "utf8"));
  const fm = parsed.data as Record<string, unknown>;
  const need = (k: string) => { if (fm[k] === undefined || fm[k] === null || fm[k] === "") throw new Error(`${file}: front matter is missing "${k}"`); return fm[k]; };
  const used = [...parsed.content.matchAll(/\]\((\/blog\/[^)\s]+)/g)].map((m) => m[1]!);
  if (typeof fm.cover === "string") used.push(fm.cover);
  const missing = !existsSync(join(process.cwd(), "public", "blog")) ? [] : used.filter((f) => /\.(svg|png|jpe?g|webp|gif)$/i.test(f) && !existsSync(join(process.cwd(), "public", f)));
  return {
    slug: String(need("slug")),
    missing,
    extra: { ...(fm.byline ? { byline: String(fm.byline) } : {}), ...(fm.checkedAt ? { checkedAt: new Date(String(fm.checkedAt instanceof Date ? fm.checkedAt.toISOString() : fm.checkedAt)) } : {}) },
    data: {
      title: String(need("title")), excerpt: fm.excerpt ? String(fm.excerpt) : null, content: parsed.content.trim() + "\n",
      tags: Array.isArray(fm.tags) ? (fm.tags as unknown[]).map(String) : [], coverImage: fm.cover ? String(fm.cover) : null,
      series: fm.series ? String(fm.series) : null, seriesOrder: typeof fm.seriesOrder === "number" ? fm.seriesOrder : null,
    },
  };
}

/** Slugs of every article that ships with the code. */
export const builtInSlugs = (): string[] => DIRS.flatMap((dir) => readdirSync(dir).filter((f) => f.endsWith(".md")).map((file) => load(dir, file).slug));

export async function seedBlog(prisma: PrismaClient, { dry = false, force = false, createOnly = false }: { dry?: boolean; force?: boolean; createOnly?: boolean } = {}) {
  const author = await prisma.user.findFirst({ where: { role: "admin" }, orderBy: { createdAt: "asc" }, select: { id: true } });
  if (!author) throw new Error("No admin user found. Create one first, then run this again.");
  const files = DIRS.flatMap((dir) => readdirSync(dir).filter((f) => f.endsWith(".md")).sort().map((file) => ({ dir, file })));
  const out = { created: [] as string[], updated: [] as string[], unchanged: [] as string[], skipped: [] as string[], missing: [] as string[] };
  for (const { dir, file } of files) {
    const { slug, data, extra, missing } = load(dir, file);
    for (const m of missing) out.missing.push(`${slug}: ${m}`);
    const hash = hashOf(data);
    const cur = await prisma.blogPost.findUnique({ where: { slug } });
    if (!cur) {
      if (!dry) await prisma.blogPost.create({ data: { ...data, ...extra, slug, lang: "id", status: "published", publishedAt: new Date(), authorId: author.id, seedHash: hash } });
      out.created.push(slug); continue;
    }
    if (createOnly) { out.unchanged.push(slug); continue; }
    const currentHash = hashOf({ title: cur.title, excerpt: cur.excerpt, content: cur.content, tags: cur.tags, coverImage: cur.coverImage, series: cur.series, seriesOrder: cur.seriesOrder });
    if (cur.seedHash === hash && currentHash === hash && cur.lang === "id") { out.unchanged.push(slug); continue; }
    const editedByAdmin = !cur.seedHash || currentHash !== cur.seedHash;
    if (editedByAdmin && !force) { out.skipped.push(slug); continue; }
    if (!dry) await prisma.blogPost.update({ where: { slug }, data: { ...data, ...extra, lang: "id", status: "published", publishedAt: cur.publishedAt ?? new Date(), seedHash: hash } });
    out.updated.push(slug);
  }
  return out;
}
