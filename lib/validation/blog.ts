// Editorial fields of a blog post, shared by the admin form and the API.
import { z } from "zod";

const text = (max: number) => z.string().trim().max(max).nullable().transform((v) => v || null);

export const editorialInput = z.object({
  series: text(60),
  seriesOrder: z.number().int().min(0).max(500).nullable(),
  lang: z.enum(["id", "en"]),
  byline: text(80),
  reviewer: text(80),
  checkedAt: z.string().nullable().transform((v) => (v ? new Date(v) : null)).refine((d) => !d || !Number.isNaN(d.getTime()), "Invalid date"),
}).partial();
export type EditorialInput = z.input<typeof editorialInput>;

export const BLOG_SERIES = ["Jelajah ITB", "Sandbox Energi", "Sandbox", "Learning How to Learn", "PKM Bootcamp", "Kebijakan", "Kolom Opini", "Riset & Inovasi"] as const;

/** Figures with no source list or link are worth a second look before publishing. */
export function needsSources(content: string): boolean {
  const body = content.replace(/<[^>]*>/g, " ");
  const hasNumbers = /\d+(?:[.,]\d+)?\s*(?:%|persen|juta|miliar|ribu|GW|MW|kWh)|\b[dg]\s*=\s*\d/i.test(body);
  const hasSources = /(^|\n|>)\s*(?:#{1,3}\s*)?(sumber|sources|referensi|daftar pustaka)\b/i.test(content);
  return hasNumbers && !hasSources;
}
