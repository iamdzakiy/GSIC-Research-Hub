import "server-only";
import { prisma } from "@/lib/prisma";
import type { OpportunityType } from "@/generated/prisma/client";
import { typeLabel } from "@/lib/opportunity-config";
import type { RailItem } from "@/components/discovery/OppRail";

const SELECT = { slug: true, title: true, organizer: true, deadline: true, type: true } as const;

export const openWhere = (now = new Date()) => ({
  isPublished: true, deadline: { gt: now }, status: { notIn: ["archived", "completed", "upcoming"] as ("archived" | "completed" | "upcoming")[] },
});

export async function getClosingSoonByType(type: OpportunityType | null, take = 8): Promise<RailItem[]> {
  const rows = await prisma.opportunity.findMany({
    where: { ...openWhere(), ...(type ? { type } : {}) }, select: SELECT, orderBy: { deadline: "asc" }, take,
  });
  return rows.map((r) => ({
    href: r.type === "competition" ? `/competitions/${r.slug}` : `/opportunities/${r.slug}`,
    title: r.title, org: r.organizer, deadline: r.deadline.toISOString(), tag: typeLabel(r.type),
  }));
}
