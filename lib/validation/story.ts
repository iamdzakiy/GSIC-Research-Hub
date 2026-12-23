// A student's "how I got in" story: shared by the form and the API. Stored as a draft blog post until an admin publishes it.
import { z } from "zod";

export const STORY_SERIES = "Cerita Lolos";

const part = (min: number, max: number) => z.string().trim().min(min, `Ceritakan sedikit lagi, minimal ${min} huruf`).max(max, `Maksimal ${max} huruf`);

export const storySchema = z.object({
  program: z.string().trim().min(3, "Tulis nama beasiswa, lomba, atau programnya").max(90, "Maksimal 90 huruf"),
  name: z.string().trim().min(2, "Tulis nama yang mau ditampilkan").max(60, "Maksimal 60 huruf"),
  story: part(80, 3000),
  prep: part(40, 2000),
  tips: part(20, 1000),
  consent: z.literal(true, { errorMap: () => ({ message: "Centang dulu kalau kamu setuju ceritanya dipublikasikan" }) }),
});
export type StoryInput = z.infer<typeof storySchema>;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const paragraphs = (s: string) => s.split(/\n{2,}/).map((p) => `<p>${esc(p.trim()).replace(/\n/g, "<br />")}</p>`).join("");

/** Plain text in, escaped HTML out (the article page sanitises it again). */
export const storyHtml = (s: StoryInput): string =>
  `<h2>Ceritaku</h2>${paragraphs(s.story)}<h2>Yang aku siapkan</h2>${paragraphs(s.prep)}<h2>Tips buat kamu</h2>${paragraphs(s.tips)}`;
