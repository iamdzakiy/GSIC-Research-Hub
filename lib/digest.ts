// The weekly "3 peluang + 1 artikel" message for the GSIC Hub group. Pure: rows in, text out.
import { detailHref } from "@/lib/dashboard";

export interface DigestOpp { slug: string; title: string; type: string; organizer: string; deadline: Date }
export interface DigestPost { slug: string; title: string }

const TYPE_LABEL: Record<string, string> = { scholarship: "Beasiswa", competition: "Lomba", research: "Riset", career: "Karier" };
const day = (d: Date) => d.toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Jakarta" });

/** Soonest first, at least two days left, a different type each while there are types to choose from. */
export function pickOpportunities<T extends DigestOpp>(rows: T[], now = new Date(), n = 3): T[] {
  const open = rows.filter((o) => o.deadline.getTime() - now.getTime() >= 2 * 86_400_000).sort((a, b) => a.deadline.getTime() - b.deadline.getTime());
  const picked = open.filter((o, i) => open.findIndex((x) => x.type === o.type) === i).slice(0, n);
  for (const o of open) if (picked.length < n && !picked.includes(o)) picked.push(o);
  return picked.sort((a, b) => a.deadline.getTime() - b.deadline.getTime());
}

export function digestText(opps: DigestOpp[], post: DigestPost | null, base: URL): string {
  const link = (path: string) => new URL(path, base).toString();
  const lines = [`*${opps.length} peluang${post ? " + 1 bacaan" : ""} minggu ini* 👀`, ""];
  opps.forEach((o, i) => lines.push(`${i + 1}. *${o.title}* (${TYPE_LABEL[o.type] ?? "Peluang"})`, `   ${o.organizer} · tutup ${day(o.deadline)}`, `   ${link(detailHref(o.type, o.slug))}`, ""));
  if (post) lines.push(`📖 *${post.title}*`, link(`/blog/${post.slug}`), "");
  lines.push(`Peluang lainnya: ${link("/opportunities")}`);
  return lines.join("\n");
}
