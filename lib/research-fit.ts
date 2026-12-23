// "Which research fits you?": four questions, four paths. Pure, so the scoring is testable.
export type Path = "lab" | "pkm" | "paper" | "field";

export const PATHS: Record<Path, { title: string; why: string; step: { label: string; href: string }; keywords: string[] }> = {
  lab: { title: "Lab or research assistant work", why: "You like going deep on one question with someone experienced beside you.", step: { label: "Find people to ask", href: "/members" }, keywords: ["assistant", "asisten", "lab", "grant", "intern"] },
  pkm: { title: "PKM with a small team", why: "You want to own an idea and build a proposal with teammates.", step: { label: "Read the PKM guide", href: "/pkm" }, keywords: ["pkm", "mbkm", "proposal"] },
  paper: { title: "Student paper or conference track", why: "You enjoy reading, writing and defending an argument.", step: { label: "Read the research notes", href: "/blog?tag=Riset" }, keywords: ["conference", "paper", "journal", "konferensi", "jurnal", "symposium"] },
  field: { title: "Field and community research", why: "You want to see the problem where it happens and help the people in it.", step: { label: "Post the role you need", href: "/partners/new" }, keywords: ["community", "social", "field", "sandbox", "pengabdian"] },
};

export const QUESTIONS: { q: string; options: { label: string; path: Path }[] }[] = [
  { q: "What sounds like a good afternoon?", options: [
    { label: "Running an experiment until it works", path: "lab" }, { label: "Sketching a product with friends", path: "pkm" },
    { label: "Reading three papers and finding the gap", path: "paper" }, { label: "Talking to people who live with the problem", path: "field" }] },
  { q: "How do you like to work?", options: [
    { label: "Under a mentor's guidance", path: "lab" }, { label: "In a team of three to five", path: "pkm" },
    { label: "Mostly on my own, with feedback", path: "paper" }, { label: "Out of the classroom", path: "field" }] },
  { q: "What do you want to hold at the end?", options: [
    { label: "A method I really understand", path: "lab" }, { label: "A funded proposal", path: "pkm" },
    { label: "A paper with my name on it", path: "paper" }, { label: "Something a community uses", path: "field" }] },
  { q: "How much time do you have each week?", options: [
    { label: "Fixed hours I can commit", path: "lab" }, { label: "Busy bursts near deadlines", path: "pkm" },
    { label: "Flexible quiet hours", path: "paper" }, { label: "Weekends and breaks", path: "field" }] },
];

/** Most-picked path. On a tie the earlier answer wins, because the first question is about interest. */
export function scoreFit(answers: Path[]): Path {
  const count = new Map<Path, number>();
  for (const a of answers) count.set(a, (count.get(a) ?? 0) + 1);
  let best: Path = answers[0] ?? "pkm";
  for (const a of answers) if (count.get(a)! > count.get(best)!) best = a;
  return best;
}

export const matchesPath = (path: Path, text: string): boolean => {
  const t = text.toLowerCase();
  return PATHS[path].keywords.some((k) => new RegExp(`\\b${k}`).test(t));
};
