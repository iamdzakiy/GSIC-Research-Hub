/**
 * Seeds every article series from docs/hub-v3/blog and docs/v4/blog. Idempotent: upserts by slug.
 *   npx tsx scripts/seed-blog-bootcamp.ts [--force] [--dry-run]
 * - Files are parsed with gray-matter. Front matter: slug, title, excerpt, tags, series, seriesOrder, cover, and optionally byline and checkedAt.
 * - Posts are Indonesian (lang "id"), published, authored by the first admin.
 * - A post an admin edited since the last seed is left alone (its fields no longer match the stored hash),
 *   and so is one that already existed without being seeded. Pass --force to overwrite those.
 * - The cover and every /blog/... figure used by an article must exist under public/. A missing file is reported.
 */
import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { seedBlog } from "../lib/blog-seed";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const DRY = process.argv.includes("--dry-run");

async function main() {
  const out = await seedBlog(prisma, { dry: DRY, force: process.argv.includes("--force") });
  console.log(`${DRY ? "[dry run] " : ""}created ${out.created.length}, updated ${out.updated.length}, unchanged ${out.unchanged.length}, skipped ${out.skipped.length}`);
  if (out.skipped.length) console.log(`Skipped (edited since the last seed, or not seeded by this script; use --force to overwrite):\n  ${out.skipped.join("\n  ")}`);
  if (out.missing.length) console.log(`Missing image files:\n  ${out.missing.join("\n  ")}`);
}
main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
