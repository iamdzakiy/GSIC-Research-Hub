import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helper";
import { HttpError, withErrorHandler } from "@/lib/api-utils";
import { rateLimit } from "@/lib/rate-limit";
import { extractOpportunity, ImportError } from "@/lib/opportunity-ai";
import { draftToPayload } from "@/lib/opportunity-broadcast";
import { opportunityInput } from "@/lib/validation/opportunity";
import { findDuplicate } from "@/lib/dedupe";
import { slugify } from "@/lib/slugify";
import { notify } from "@/lib/notify";
import { detailHref } from "@/lib/dashboard";

export const runtime = "nodejs";
export const maxDuration = 120;

const source = z.object({
  text: z.string().trim().max(100_000).optional(),
  url: z.string().trim().url().max(1000).optional(),
  image: z.object({ data: z.string().max(4_000_000, "That poster is too large. Use one under 3 MB."), mediaType: z.enum(["image/png", "image/jpeg", "image/webp"]) }).optional(),
}).refine((b) => !!(b.text || b.url || b.image), "Paste text, a link or a poster.");
const ids = z.array(z.string().max(40)).min(1).max(100);
/** What a row looked like before a bulk action. The client sends it back to undo. */
const before = z.object({ id: z.string().max(40), status: z.enum(["active", "upcoming", "ongoing", "completed", "archived"]), isPublished: z.boolean(), deadline: z.string().datetime(), verifiedAt: z.string().datetime().nullable(), missingFields: z.array(z.string().max(40)).max(20) });
const action = z.discriminatedUnion("action", [
  z.object({ action: z.enum(["publish", "verify", "archive", "resolve", "reopen"]), ids }),
  z.object({ action: z.literal("extend"), ids, deadline: z.string().datetime() }),
  z.object({ action: z.literal("restore"), rows: z.array(before).min(1).max(100) }),
]);

/** Facts a student needs. Empty ones are flagged on the review screen. */
const CHECKED = ["deadline", "link", "organizer", "summary", "levels", "requiredDocuments", "fundingType"] as const;

export const GET = withErrorHandler(async (request: Request) => {
  await requireAdmin(request);
  const now = new Date();
  const month = new Date(now.getTime() - 30 * 86_400_000);
  const [drafts, published, stale, reports, top] = await Promise.all([
    prisma.opportunity.findMany({ where: { isPublished: false, status: { not: "archived" } }, orderBy: { createdAt: "desc" }, take: 100 }),
    prisma.opportunity.findMany({ where: { isPublished: true }, select: { id: true, title: true, link: true, slug: true } }),
    prisma.opportunity.findMany({
      where: { isPublished: true, status: { not: "archived" }, OR: [{ deadline: { lt: now } }, { verifiedAt: null, createdAt: { lt: month } }, { verifiedAt: { lt: month } }] },
      select: { id: true, slug: true, title: true, deadline: true, verifiedAt: true }, orderBy: { deadline: "asc" }, take: 200,
    }),
    prisma.listingReport.findMany({ where: { resolvedAt: null }, orderBy: { createdAt: "desc" }, take: 100, include: { opportunity: { select: { slug: true, title: true } } } }),
    prisma.opportunity.findMany({ where: { isPublished: true }, orderBy: [{ views: "desc" }], take: 10, select: { id: true, title: true, views: true, clicks: true, _count: { select: { savedBy: true } } } }),
  ]);
  return NextResponse.json({
    ok: true,
    drafts: drafts.map((d) => ({ ...d, duplicateOf: findDuplicate(d, published)?.title ?? null })),
    stale, reports, top,
  });
});

/** One source in, one unpublished draft out. Nothing is ever published here. */
export const POST = withErrorHandler(async (request: Request) => {
  const admin = await requireAdmin(request);
  if (!rateLimit(`inbox:${admin.id}`, 60, 60 * 60_000).ok) throw new HttpError(429, "Too many imports this hour.");
  const parsed = source.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new HttpError(422, parsed.error.issues[0]?.message ?? "Invalid input.");
  const { text, url, image } = parsed.data;

  let payload: ReturnType<typeof draftToPayload>;
  try { payload = draftToPayload(await extractOpportunity({ text, url, image })); }
  catch (e) { if (e instanceof ImportError) throw new HttpError(422, e.message); throw e; }

  const missing: string[] = CHECKED.filter((k) => { const v = payload[k]; return Array.isArray(v) ? !v.length : !v; });
  // The column is required, so a missing deadline gets a past placeholder that is flagged and cannot be published.
  const valid = opportunityInput.safeParse({ ...payload, title: payload.title || "Untitled draft", organizer: payload.organizer || "Unknown", deadline: payload.deadline || new Date().toISOString(), isPublished: false });
  if (!valid.success) throw new HttpError(422, `The draft did not validate: ${valid.error.issues[0]?.path.join(".")} ${valid.error.issues[0]?.message}`);
  const { slug: _slug, deadline, link, contactEmail, guidebookUrl, category, ...rest } = valid.data;

  const base = slugify(valid.data.title) || "draft";
  let slug = base;
  for (let i = 1; await prisma.opportunity.findUnique({ where: { slug } }); i++) slug = `${base}-${i}`;
  const created = await prisma.opportunity.create({
    data: {
      ...(rest as Omit<Prisma.OpportunityCreateInput, "slug" | "deadline">),
      slug, deadline: new Date(deadline), link: link || null, contactEmail: contactEmail || null, guidebookUrl: guidebookUrl || null, category: category || null,
      isPublished: false, sourceUrl: url ?? null, sourceText: text ?? (image ? "(poster image)" : null), missingFields: missing,
    },
    select: { id: true, title: true },
  });
  return NextResponse.json({ ok: true, ...created }, { status: 201 });
});

export const PATCH = withErrorHandler(async (request: Request) => {
  await requireAdmin(request);
  const parsed = action.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new HttpError(422, "Nothing to do.");
  const body = parsed.data;
  const now = new Date();
  if (body.action === "restore") {
    await prisma.$transaction(body.rows.map(({ id, status, isPublished, deadline, verifiedAt, missingFields }) => prisma.opportunity.updateMany({
      where: { id }, data: { status, isPublished, deadline: new Date(deadline), verifiedAt: verifiedAt ? new Date(verifiedAt) : null, missingFields },
    })));
    return NextResponse.json({ ok: true, done: body.rows.length, skipped: 0 });
  }
  if (body.action === "resolve" || body.action === "reopen") {
    const r = await prisma.listingReport.updateMany({ where: { id: { in: body.ids } }, data: { resolvedAt: body.action === "resolve" ? now : null } });
    return NextResponse.json({ ok: true, done: r.count, skipped: 0 });
  }
  if (body.action === "extend" && new Date(body.deadline) <= now) throw new HttpError(422, "Pick a date in the future.");

  // A deadline the source never stated is a placeholder, so publishing waits for the real one.
  const rows = await prisma.opportunity.findMany({
    where: { id: { in: body.ids }, ...(body.action === "publish" ? { NOT: { missingFields: { has: "deadline" } } } : {}) },
    select: { id: true, slug: true, title: true, type: true, submittedById: true, status: true, isPublished: true, deadline: true, verifiedAt: true, missingFields: true },
  });
  if (body.action === "extend") {
    await prisma.$transaction(rows.map((r) => prisma.opportunity.update({ where: { id: r.id }, data: { deadline: new Date(body.deadline), verifiedAt: now, missingFields: r.missingFields.filter((f) => f !== "deadline") } })));
  } else {
    await prisma.opportunity.updateMany({
      where: { id: { in: rows.map((r) => r.id) } },
      data: body.action === "publish" ? { isPublished: true, verifiedAt: now } : body.action === "verify" ? { verifiedAt: now } : { status: "archived" },
    });
    // Publishing something archived brings it back as active.
    if (body.action === "publish") await prisma.opportunity.updateMany({ where: { id: { in: rows.filter((r) => r.status === "archived").map((r) => r.id) } }, data: { status: "active" } });
  }
  if (body.action === "publish") {
    for (const r of rows.filter((x) => !x.isPublished && x.submittedById)) {
      await notify(r.submittedById!, { kind: "admin_submission", inApp: true, title: `Published: ${r.title}`, body: "Thanks for submitting it. It is now on GSIC Hub.", path: detailHref(r.type, r.slug) });
    }
  }
  return NextResponse.json({
    ok: true, done: rows.length, skipped: body.ids.length - rows.length,
    before: rows.map(({ id, status, isPublished, deadline, verifiedAt, missingFields }) => ({ id, status, isPublished, deadline, verifiedAt, missingFields })),
  });
});
