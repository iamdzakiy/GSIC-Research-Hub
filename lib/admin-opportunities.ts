// Pure rules for the admin opportunity list, shared by the API and its tests.
import type { Prisma } from "@/generated/prisma/client";

export const ADMIN_FILTERS = [
  ["all", "All"], ["open", "Open"], ["closed", "Past deadline"], ["nolink", "Missing link"], ["stale", "Not verified in 30 days"], ["draft", "Drafts"], ["archived", "Archived"],
] as const;
export type AdminFilter = (typeof ADMIN_FILTERS)[number][0];
export const ADMIN_PAGE = 50;
const DAY = 86_400_000;

export const isAdminFilter = (v: string | null): v is AdminFilter => ADMIN_FILTERS.some(([k]) => k === v);

export function filterWhere(f: AdminFilter, now = new Date()): Prisma.OpportunityWhereInput {
  const live: Prisma.OpportunityWhereInput = { isPublished: true, status: { not: "archived" } };
  const month = new Date(+now - 30 * DAY);
  switch (f) {
    case "open": return { ...live, deadline: { gte: now } };
    case "closed": return { ...live, deadline: { lt: now } };
    case "nolink": return { status: { not: "archived" }, OR: [{ link: null }, { link: "" }] };
    case "stale": return { ...live, deadline: { gte: now }, OR: [{ verifiedAt: null, createdAt: { lt: month } }, { verifiedAt: { lt: month } }] };
    case "draft": return { isPublished: false, status: { not: "archived" } };
    case "archived": return { status: "archived" };
    default: return {};
  }
}

/** Start of each of the last `n` weeks, oldest first, the last one ending now. */
export function weekEnds(now: Date, n = 8): { from: Date; to: Date }[] {
  return Array.from({ length: n }, (_, i) => { const to = new Date(+now - (n - 1 - i) * 7 * DAY); return { from: new Date(+to - 7 * DAY), to }; });
}
export const countPerWeek = (dates: Date[], weeks: { from: Date; to: Date }[]) => weeks.map((w) => dates.filter((d) => d > w.from && d <= w.to).length);
