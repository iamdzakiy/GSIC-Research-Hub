import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "../generated/prisma/client";
import { hashOf, seedBlog } from "../lib/blog-seed";

type Row = Record<string, unknown> & { slug: string };

function fake(rows: Row[]) {
  const updates: { slug: string; data: Record<string, unknown> }[] = [];
  const db = {
    user: { findFirst: async () => ({ id: "admin" }) },
    blogPost: {
      findUnique: async ({ where }: { where: { slug: string } }) => rows.find((r) => r.slug === where.slug) ?? null,
      create: vi.fn(async () => ({})),
      update: async ({ where, data }: { where: { slug: string }; data: Record<string, unknown> }) => { updates.push({ slug: where.slug, data }); },
    },
  };
  return { db: db as unknown as PrismaClient, updates, create: db.blogPost.create };
}

const old = { title: "Old", excerpt: "x", content: "Old text\n", tags: ["Opini"], coverImage: null, series: "Kolom Opini", seriesOrder: 2 };
const row = (over: object = {}): Row => ({ slug: "opini-ditolak-itu-data", ...old, seedHash: hashOf(old), lang: "id", status: "published", publishedAt: new Date(0), ...over });

describe("built-in articles", () => {
  it("refreshes an article nobody edited and adds the missing ones", async () => {
    const f = fake([row()]);
    const out = await seedBlog(f.db, { keepStatus: true });
    expect(out.updated).toEqual(["opini-ditolak-itu-data"]);
    expect(out.created).toContain("riset-penilai-proposal-tidak-sepakat");
    expect(out.missing).toEqual([]);
  });
  it("never overwrites an article an admin edited", async () => {
    const f = fake([row({ content: "Edited by an admin\n" })]);
    const out = await seedBlog(f.db, { keepStatus: true });
    expect(out.skipped).toEqual(["opini-ditolak-itu-data"]);
    expect(f.updates).toEqual([]);
  });
  it("leaves an unpublished article unpublished", async () => {
    const f = fake([row({ status: "draft" })]);
    await seedBlog(f.db, { keepStatus: true });
    expect(f.updates[0]?.data).not.toHaveProperty("status");
  });
});
