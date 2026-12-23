// Duplicate detection for listings: same link, or a near-identical title.
export interface DedupeItem { id?: string; title: string; link?: string | null }

export const normalizeLink = (l: string | null | undefined): string => {
  if (!l) return "";
  try { const u = new URL(l.trim()); return `${u.host.replace(/^www\./, "")}${u.pathname.replace(/\/+$/, "")}${u.search}`.toLowerCase(); }
  catch { return l.trim().toLowerCase(); }
};
const words = (t: string) => new Set(t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").split(" ").filter((w) => w.length > 1));

export function titleSimilarity(a: string, b: string): number {
  const x = words(a), y = words(b);
  if (!x.size || !y.size) return 0;
  const both = [...x].filter((w) => y.has(w)).length;
  return both / (x.size + y.size - both);
}

export function findDuplicate<T extends DedupeItem>(item: DedupeItem, existing: T[]): T | null {
  const link = normalizeLink(item.link);
  // Two editions of one program differ only by year, so a year mismatch is never a duplicate by title.
  const year = (t: string) => t.match(/\b20\d\d\b/)?.[0] ?? "";
  return existing.find((e) => (!!link && normalizeLink(e.link) === link && year(item.title) === year(e.title))
    || (year(item.title) === year(e.title) && titleSimilarity(item.title, e.title) >= 0.75)) ?? null;
}
