// The dashboard's two decisions, pure so they are testable: the one next step, and what is "for you" and why.
import { levelFromNim } from "@/lib/eligibility";
import { uncheckedCount } from "@/lib/tracker";

export interface NextStep { title: string; body: string; href: string; cta: string }
export interface SavedLite { slug: string; title: string; deadline: string; type: string; requiredDocuments: string[]; checkedDocs: string[]; stage: string }

export const detailHref = (type: string, slug: string) => (type === "competition" ? `/competitions/${slug}` : `/opportunities/${slug}`);

export function nextStep(i: { saved: SavedLite[]; pendingPost: string | null; profilePct: number; now?: Date; teamRequest?: { id: string; title: string; count: number } | null; match?: { item: ForYouOpp; why: string | null } | null }): NextStep {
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
  if (i.teamRequest) { const n = i.teamRequest.count; return { title: `${n} ${n === 1 ? "person is" : "people are"} waiting for your answer`, body: `They responded to "${i.teamRequest.title}".`, href: `/partners/${i.teamRequest.id}#responses`, cta: "See who" }; }
  if (i.pendingPost) return { title: "Your post-test is waiting", body: `Finish ${i.pendingPost} to see how much you gained.`, href: "/rapor", cta: "Open your report card" };
  const later = i.saved.filter((s) => !["submitted", "result"].includes(s.stage) && +new Date(s.deadline) > +now)
    .map((s) => ({ s, left: uncheckedCount(s.requiredDocuments, s.checkedDocs) })).filter((x) => x.left > 0).sort((a, b) => +new Date(a.s.deadline) - +new Date(b.s.deadline))[0];
  if (later) return { title: `${later.left} ${later.left === 1 ? "document" : "documents"} left for ${later.s.title}`, body: "Tick one off today and the last week gets easier.", href: detailHref(later.s.type, later.s.slug), cta: "Open the checklist" };
  if (i.match && !i.saved.some((s) => s.slug === i.match!.item.slug)) return { title: i.match.item.title, body: `${i.match.why ? `${i.match.why}.` : `From ${i.match.item.organizer}.`} Save it and we remind you 7 days and 1 day before it closes.`, href: detailHref(i.match.item.type, i.match.item.slug), cta: "Take a look" };
  if (!i.saved.length) return { title: "Save your first opportunity", body: "You will get a reminder 7 days and 1 day before it closes.", href: "/explore", cta: "Explore" };
  if (i.profilePct < 100) return { title: "Finish your profile", body: `It is ${i.profilePct}% done. A full profile explains your eligibility and speeds up event sign-up.`, href: "/settings#profile", cta: "Finish profile" };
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
