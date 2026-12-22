import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helper";
import { HttpError, withErrorHandler } from "@/lib/api-utils";
import { planImport } from "@/lib/csv-import";

const body = z.object({ csv: z.string().min(1).max(1_000_000), apply: z.boolean().default(false) });

/** Dry run by default: what would be created, updated or skipped. With apply, upsert on slug. */
export const POST = withErrorHandler(async (request: Request) => {
  await requireAdmin(request);
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new HttpError(422, "Paste the CSV first.");
  const existing = await prisma.opportunity.findMany({ select: { slug: true, title: true, link: true } });
  const rows = planImport(parsed.data.csv, existing);
  if (rows.length > 300) throw new HttpError(422, "Import at most 300 rows at a time.");

  if (parsed.data.apply) {
    for (const row of rows) {
      if (row.action === "skip" || !row.data) continue;
      const d = row.data;
      const values: Record<string, unknown> = { ...d, deadline: new Date(d.deadline), link: d.link || null, contactEmail: d.contactEmail || null, guidebookUrl: d.guidebookUrl || null, category: d.category || null };
      delete values.slug;
      // An update touches only the columns that are in the file, so nothing else is wiped.
      if (row.action === "update") await prisma.opportunity.update({ where: { slug: row.slug }, data: Object.fromEntries(Object.entries(values).filter(([k]) => row.keys?.includes(k))) as Prisma.OpportunityUpdateInput });
      else await prisma.opportunity.create({ data: { ...(values as Omit<Prisma.OpportunityCreateInput, "slug">), slug: row.slug } });
    }
  }
  return NextResponse.json({ ok: true, applied: parsed.data.apply, rows: rows.map(({ line, title, slug, action, errors, duplicateOf }) => ({ line, title, slug, action, errors, duplicateOf })) });
});
