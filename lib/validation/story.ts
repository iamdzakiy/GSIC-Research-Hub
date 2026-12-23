// A student's "how I got in" story: shared by the form and the API. Stored as a draft blog post until an admin publishes it.
import { z } from "zod";
import { T } from "@/lib/text";

export const STORY_SERIES = "Cerita Lolos";

const part = (min: number, max: number) => z.string().trim().min(min, `Tell us a little more, at least ${min} characters`).max(max, `Use at most ${max} characters`);

export const storySchema = z.object({
  program: z.string().trim().min(3, T.stories.needProgram).max(90, T.stories.max90),
  name: z.string().trim().min(2, T.stories.needName).max(60, T.stories.max60),
  story: part(80, 3000),
  prep: part(40, 2000),
  tips: part(20, 1000),
  consent: z.literal(true, { errorMap: () => ({ message: T.stories.needConsent }) }),
});
export type StoryInput = z.infer<typeof storySchema>;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const paragraphs = (s: string) => s.split(/\n{2,}/).map((p) => `<p>${esc(p.trim()).replace(/\n/g, "<br />")}</p>`).join("");

/** Plain text in, escaped HTML out (the article page sanitises it again). */
export const storyHtml = (s: StoryInput): string =>
  `<h2>Ceritaku</h2>${paragraphs(s.story)}<h2>Yang aku siapkan</h2>${paragraphs(s.prep)}<h2>Tips buat kamu</h2>${paragraphs(s.tips)}`;
