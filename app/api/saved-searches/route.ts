import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth-helper";
import { HttpError, withErrorHandler } from "@/lib/api-utils";
import { parseFilters, toQueryString } from "@/lib/opportunity-query";

const MAX = 10;
const create = z.object({ label: z.string().trim().min(1).max(80), query: z.string().max(500) });
const remove = z.object({ id: z.string().trim().min(1).max(40) });
const clean = (query: string) => {
  const p = new URLSearchParams(query);
  const raw: Record<string, string[]> = {};
  p.forEach((v, k) => { (raw[k] ??= []).push(v); });
  const { page: _page, sort: _sort, ...f } = parseFilters(raw);
  return toQueryString(f);
};

export const GET = withErrorHandler(async (request: Request) => {
  const user = await requireUser(request);
  const searches = await prisma.savedSearch.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, select: { id: true, label: true, query: true } });
  return NextResponse.json({ ok: true, searches });
});

export const POST = withErrorHandler(async (request: Request) => {
  const user = await requireUser(request);
  const parsed = create.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new HttpError(422, "Nothing to save.");
  const query = clean(parsed.data.query);
  if (!query) throw new HttpError(422, "Choose a filter or a search word first.");
  if ((await prisma.savedSearch.count({ where: { userId: user.id } })) >= MAX) throw new HttpError(422, `You can keep up to ${MAX} saved searches.`);
  await prisma.savedSearch.upsert({
    where: { userId_query: { userId: user.id, query } },
    update: { label: parsed.data.label }, create: { userId: user.id, label: parsed.data.label, query },
  });
  return NextResponse.json({ ok: true }, { status: 201 });
});

export const DELETE = withErrorHandler(async (request: Request) => {
  const user = await requireUser(request);
  const parsed = remove.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new HttpError(422, "Missing search.");
  await prisma.savedSearch.deleteMany({ where: { id: parsed.data.id, userId: user.id } });
  return NextResponse.json({ ok: true });
});
