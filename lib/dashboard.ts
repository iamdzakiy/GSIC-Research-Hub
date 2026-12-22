// The dashboard's two decisions, pure so they are testable: the one next step, and what is "for you" and why.
import { levelFromNim } from "@/lib/eligibility";
import { uncheckedCount } from "@/lib/tracker";

export interface NextStep { title: string; body: string; href: string; cta: string }
export interface SavedLite { slug: string; title: string; deadline: string; type: string; requiredDocuments: string[]; checkedDocs: string[]; stage: string }

export const detailHref = (type: string, slug: string) => (type === "competition" ? `/competitions/${slug}` : `/opportunities/${slug}`);

export function nextStep(i: { saved: SavedLite[]; pendingPost: string | null; profilePct: number; now?: Date }): NextStep {
  const now = i.now ?? new Date();
  const soon = i.saved
    .filter((s) => !["submitted", "result"].includes(s.stage))
    .map((s) => ({ s, days: Math.ceil((+new Date(s.deadline) - +now) / 86_400_000) }))
    .filter((x) => x.days >= 0 && x.days <= 7)
    .sort((a, b) => a.days - b.days)[0];
  if (soon) {
    const left = uncheckedCount(soon.s.requiredDocuments, soon.s.checkedDocs);
    const when = soon.days === 0 ? "closes today" : soon.days === 1 ? "closes tomorrow" : `closes in ${soon.days} days`;
    return { title: `${soon.s.title} ${when}`, body: left ? `${left} ${left === 1 ? "document is" : "documents are"} still unchecked.` : "Send it when you are ready, then mark it Submitted.", href: detailHref(soon.s.type, soon.s.slug), cta: "Open it" };
  }
  if (i.pendingPost) return { title: "Your post-test is waiting", body: `Finish ${i.pendingPost} to see how much you gained.`, href: "/rapor", cta: "Open your report card" };
  if (i.profilePct < 100) return { title: "Finish your profile", body: `It is ${i.profilePct}% done. A full profile explains your eligibility and speeds up event sign-up.`, href: "/settings#profile", cta: "Finish profile" };
  if (!i.saved.length) return { title: "Save your first opportunity", body: "You will get a reminder 7 days and 1 day before it closes.", href: "/explore", cta: "Explore" };
  return { title: "Look for teammates", body: "Say which role you need, or answer someone else's post.", href: "/partners", cta: "Open Teams" };
}

export interface ForYouOpp { slug: string; title: string; organizer: string; type: string; deadline: string; levels?: string[]; fieldsOfStudy?: string[] }
export interface ForYouProfile { nim?: string | null; faculty?: string | null; major?: string | null; interests?: string[] }

/** Items that do not exclude the person, best explained first, then nearest deadline. */
export function forYou<T extends ForYouOpp>(items: T[], type: string, p: ForYouProfile, now = new Date()): { item: T; why: string | null }[] {
  const level = levelFromNim(p.nim);
  const mine = [p.major, p.faculty].filter((x): x is string => !!x).map((x) => x.toLowerCase());
  return items
    .filter((o) => o.type === type && new Date(o.deadline) > now && !(level && o.levels?.length && !o.levels.includes(level)))
    .map((item) => {
      const why: string[] = [];
      if (level && item.levels?.includes(level)) why.push(`open to ${level}`);
      const field = item.fieldsOfStudy?.find((f) => mine.some((m) => m.includes(f.toLowerCase()) || f.toLowerCase().includes(m)));
      if (field) why.push(`it lists ${field}`);
      if (p.interests?.includes(type)) why.push(`you picked ${type}`);
      return { item, why: why.length ? `Because ${why.join(" and ")}` : null, score: why.length };
    })
    .sort((a, b) => b.score - a.score || +new Date(a.item.deadline) - +new Date(b.item.deadline))
    .map(({ item, why }) => ({ item, why }));
}
