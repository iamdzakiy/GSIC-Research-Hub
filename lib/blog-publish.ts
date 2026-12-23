import "server-only";
import { prisma } from "@/lib/prisma";
import { seedBlog } from "@/lib/blog-seed";

let done: Promise<void> | null = null;

/**
 * Articles that ship with a deploy appear on their own: the first visit after it adds the missing ones and refreshes
 * the ones still exactly as we last published them. An article an admin edited is never touched, and an unpublished one stays unpublished. A failure is retried on the next visit.
 */
export function publishNewArticles(): Promise<void> {
  done ??= seedBlog(prisma, { keepStatus: true })
    .then(() => undefined)
    .catch((e: unknown) => { done = null; console.error("[blog] could not publish built-in articles", e instanceof Error ? e.message : e); });
  return done;
}
