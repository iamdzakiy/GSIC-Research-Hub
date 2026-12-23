import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth-helper";
import { HttpError, withErrorHandler, zodFieldErrors } from "@/lib/api-utils";
import { rateLimit } from "@/lib/rate-limit";
import { slugify } from "@/lib/slugify";
import { STORY_SERIES, storyHtml, storySchema } from "@/lib/validation/story";
import { T } from "@/lib/text";

export const runtime = "nodejs";

/** A signed-in member sends their story. It stays a draft until an admin publishes it. */
export const POST = withErrorHandler(async (request: Request) => {
  const user = await requireUser(request);
  if (!rateLimit(`story:${user.id}`, 5, 3_600_000).ok) throw new HttpError(429, T.stories.tooMany);
  const parsed = storySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new HttpError(422, T.stories.fix, zodFieldErrors(parsed.error));
  if ((await prisma.blogPost.count({ where: { authorId: user.id, series: STORY_SERIES, status: "draft" } })) >= 3) {
    throw new HttpError(429, T.stories.waiting);
  }
  const d = parsed.data;
  await prisma.blogPost.create({
    data: {
      title: `Lolos ${d.program}: cerita ${d.name}`,
      slug: `cerita-${slugify(d.program).slice(0, 50)}-${randomBytes(3).toString("hex")}`,
      content: storyHtml(d), excerpt: d.story.replace(/\s+/g, " ").slice(0, 160),
      tags: ["cerita"], series: STORY_SERIES, lang: "id", byline: d.name, status: "draft", authorId: user.id,
    },
  });
  return NextResponse.json({ ok: true });
});
