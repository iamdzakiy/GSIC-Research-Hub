import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest, requireAdmin } from "@/lib/auth-helper";
import { withErrorHandler, parsePagination } from "@/lib/api-utils";
import { slugify } from "@/lib/slugify";
import { opportunityInput } from "@/lib/validation/opportunity";
import { fieldErrors } from "@/lib/validation/auth";
import { notify } from "@/lib/notify";

const JSON_KEYS = ["eligibilityCriteria", "applySteps", "selectionStages", "faqs", "quickFacts", "socialLinks", "timeline"] as const;

async function isAdminReq(request: Request) {
  const auth = await getUserFromRequest(request);
  return !!auth && (await prisma.user.findUnique({ where: { id: auth.id }, select: { role: true } }))?.role === "admin";
}

/** Pasted announcements and review notes are for admins only. */
const internal = (admin: boolean) => (admin ? undefined : ({ sourceText: true, missingFields: true } as const));

export const GET = withErrorHandler(async (request: Request) => {
  const url = new URL(request.url);
  const slug = url.searchParams.get("slug");
  const type = url.searchParams.get("type")?.trim();
  const status = url.searchParams.get("status")?.trim();
  const search = url.searchParams.get("search")?.trim() || "";
  const { skip, take } = parsePagination(url);

  if (slug) {
    const admin = await isAdminReq(request);
    const opp = await prisma.opportunity.findFirst({ where: { OR: [{ slug }, { id: slug }], ...(admin ? {} : { isPublished: true }) }, omit: internal(admin) });
    return NextResponse.json(opp ? [opp] : []);
  }

  // Unpublished (user-submitted, awaiting review) items are visible to admins only.
  const isAdmin = await isAdminReq(request);
  const unpublished = url.searchParams.get("unpublished");
  const where: Prisma.OpportunityWhereInput = {
    ...(isAdmin ? (unpublished === "only" ? { isPublished: false } : {}) : { isPublished: true }),
    ...(type ? { type: type as never } : {}),
    ...(status ? { status: status as never } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" as const } },
            { description: { contains: search, mode: "insensitive" as const } },
            { organizer: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  // Still-open items first (soonest deadline on top), then past ones (latest first), so expired entries never lead the list.
  const now = new Date();
  const openSide: Prisma.OpportunityWhereInput = { AND: [where, { deadline: { gte: now } }] };
  const pastSide: Prisma.OpportunityWhereInput = { AND: [where, { deadline: { lt: now } }] };
  const [openCount, total] = await Promise.all([prisma.opportunity.count({ where: openSide }), prisma.opportunity.count({ where })]);
  const ahead = skip < openCount ? await prisma.opportunity.findMany({ where: openSide, orderBy: { deadline: "asc" }, skip, take, omit: internal(isAdmin) }) : [];
  const behind = ahead.length < take ? await prisma.opportunity.findMany({ where: pastSide, orderBy: { deadline: "desc" }, skip: Math.max(0, skip - openCount), take: take - ahead.length, omit: internal(isAdmin) }) : [];
  const opportunities = [...ahead, ...behind];
  return NextResponse.json({ opportunities, total, page: Math.floor(skip / take) + 1, pageSize: take });
});

/** Validated payload -> Prisma data (only keys that were actually sent). */
function toData(input: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v === undefined || k === "slug") continue;
    if (k === "deadline") out.deadline = new Date(v as string);
    else if (k === "link" || k === "contactEmail" || k === "guidebookUrl" || k === "category") out[k] = v ? v : null;
    else if ((JSON_KEYS as readonly string[]).includes(k)) out[k] = v as Prisma.InputJsonValue;
    else out[k] = v;
  }
  return out;
}

export const POST = withErrorHandler(async (request: Request) => {
  await requireAdmin(request);
  const parsed = opportunityInput.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid data", fieldErrors: fieldErrors(parsed.error) }, { status: 400 });

  const baseSlug = parsed.data.slug || slugify(parsed.data.title) || "opportunity";
  let slug = baseSlug;
  for (let i = 1; await prisma.opportunity.findUnique({ where: { slug } }); i++) slug = `${baseSlug}-${i}`;

  const created = await prisma.opportunity.create({ data: { ...(toData(parsed.data) as Prisma.OpportunityCreateInput), slug } });
  return NextResponse.json(created, { status: 201 });
});

export const PUT = withErrorHandler(async (request: Request) => {
  await requireAdmin(request);
  const { id, ...rest } = await request.json();
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const parsed = opportunityInput.partial().safeParse(rest);
  if (!parsed.success) return NextResponse.json({ error: "Invalid data", fieldErrors: fieldErrors(parsed.error) }, { status: 400 });

  const data = toData(parsed.data) as Prisma.OpportunityUpdateInput;
  if (parsed.data.slug) data.slug = slugify(parsed.data.slug);
  const before = await prisma.opportunity.findUnique({ where: { id }, select: { isPublished: true, submittedById: true, deadline: true, missingFields: true } });
  // A deadline the source never stated is a placeholder: publishing waits until someone types the real one.
  if (before?.missingFields.includes("deadline")) {
    const changed = data.deadline instanceof Date && data.deadline.getTime() !== before.deadline.getTime();
    if (changed) data.missingFields = before.missingFields.filter((f) => f !== "deadline");
    else if (data.isPublished === true) return NextResponse.json({ error: "Set the real deadline before publishing." }, { status: 422 });
  }
  const updated = await prisma.opportunity.update({ where: { id }, data });
  // Approving a user submission tells the submitter.
  if (before && !before.isPublished && updated.isPublished && before.submittedById) {
    await notify(before.submittedById, {
      kind: "admin_submission", inApp: true, title: `Published: ${updated.title}`, body: "Thanks for submitting it. It is now on GSIC Hub.",
      path: `/competitions/${updated.slug}`,
    });
  }
  return NextResponse.json(updated);
});

export const DELETE = withErrorHandler(async (request: Request) => {
  await requireAdmin(request);
  const { id } = await request.json();
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.opportunity.delete({ where: { id } });
  return NextResponse.json({ success: true });
});
