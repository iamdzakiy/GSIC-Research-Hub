import "server-only";
import { prisma } from "@/lib/prisma";
import { seedBlog } from "@/lib/blog-seed";

let done: Promise<void> | null = null;

/**
 * Articles that ship with a deploy appear on their own: the first visit after it adds the missing ones.
 * Create-only, so anything an admin edited or unpublished is never touched. A failure is retried on the next visit.
 */
export function publishNewArticles(): Promise<void> {
  done ??= seedBlog(prisma, { createOnly: true })
    .then(() => undefined)
    .catch((e: unknown) => { done = null; console.error("[blog] could not publish built-in articles", e instanceof Error ? e.message : e); });
  return done;
}
