"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Check, Heart, X } from "lucide-react";
import { confetti } from "@/lib/confetti";
import { roleText } from "@/lib/partner-labels";
import { T } from "@/lib/text";

export interface SwipePost { id: string; title: string; context: string; kind: "team_needs_member" | "looking_for_team"; roles: string[]; skills: string[]; description: string; owner: string; major: string | null; days: number }

const THRESHOLD = 90;

/** Tinder-style browse: drag right (or press Tertarik) to shortlist, left (or Lewati) to skip. Responding still happens on the post page. */
export default function SwipeDeck({ posts }: { posts: SwipePost[] }) {
  const [i, setI] = useState(0);
  const [liked, setLiked] = useState<SwipePost[]>([]);
  const [dx, setDx] = useState(0);
  const start = useRef<number | null>(null);
  const card = posts[i];

  const decide = (yes: boolean) => {
    if (!card) return;
    if (yes) { setLiked((l) => [...l, card]); confetti("saved"); }
    setDx(0); setI((n) => n + 1);
  };
  const down = (e: React.PointerEvent) => { start.current = e.clientX; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); };
  const move = (e: React.PointerEvent) => { if (start.current !== null) setDx(e.clientX - start.current); };
  const up = () => { if (start.current === null) return; start.current = null; if (dx > THRESHOLD) decide(true); else if (dx < -THRESHOLD) decide(false); else setDx(0); };
  const key = (e: React.KeyboardEvent) => { if (e.key === "ArrowRight") decide(true); if (e.key === "ArrowLeft") decide(false); };

  if (!posts.length) return <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">No open posts right now. Check back later, or <Link href="/partners/new" className="font-medium text-brand-700 hover:underline">write your own</Link>.</p>;

  if (!card) {
    return (
      <div className="rounded-2xl border border-mint/40 bg-white p-6">
        <h2 className="font-display text-xl font-semibold text-ink">{liked.length ? `You liked ${liked.length} ${liked.length === 1 ? "post" : "posts"}` : T.swipe.nothing}</h2>
        <ul className="mt-4 space-y-2">
          {liked.map((p) => <li key={p.id}><Link href={`/partners/${p.id}`} className="block rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-brand-700 hover:border-brand-600">{p.title} <span className="text-slate-500">· {p.owner}</span> →</Link></li>)}
        </ul>
        <p className="mt-4 text-sm text-slate-600">{T.swipe.how}</p>
        <button type="button" onClick={() => { setI(0); setLiked([]); }} className="mt-4 text-sm font-medium text-brand-700 hover:underline">{T.swipe.restart}</button>
      </div>
    );
  }
  const lft = card.kind === "looking_for_team";
  return (
    <div onKeyDown={key}>
      <p className="mb-3 text-center text-xs text-slate-500" aria-live="polite">{i + 1} of {posts.length}</p>
      <div className="relative mx-auto h-[26rem] max-w-sm touch-pan-y select-none">
        {posts[i + 1] && <div className="absolute inset-0 translate-y-3 scale-95 rounded-2xl border border-slate-200 bg-white/70" aria-hidden="true" />}
        <article tabIndex={0} aria-label={`${card.title}. Right arrow if you are interested, left arrow to skip.`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          style={{ transform: `translateX(${dx}px) rotate(${dx / 18}deg)`, transition: start.current === null ? "transform var(--dur-base) var(--ease-out)" : "none" }}
          className="absolute inset-0 flex cursor-grab flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 active:cursor-grabbing">
          {dx > 30 && <span className="absolute left-4 top-4 rounded border-2 border-mint px-2 py-0.5 text-sm font-bold text-navy">{T.swipe.tag}</span>}
          {dx < -30 && <span className="absolute right-4 top-4 rounded border-2 border-rose-400 px-2 py-0.5 text-sm font-bold text-rose-500">{T.swipe.skipTag}</span>}
          <span className={`label-mono w-fit rounded px-1.5 py-0.5 ${lft ? "bg-cream-200 text-navy" : "bg-mint-100 text-navy"}`}>{lft ? T.swipe.lookingTeam : T.swipe.lookingMember}</span>
          <h2 className="mt-3 font-display text-xl font-semibold leading-snug text-ink">{card.title}</h2>
          <p className="mt-0.5 text-sm text-ink-3">{card.context}</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">{card.roles.map((r) => <li key={r} className="rounded-md border border-brand-200 bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-800">{roleText(r)}</li>)}{card.skills.slice(0, 4).map((s) => <li key={s} className="rounded-md bg-paper-2 px-2 py-0.5 text-xs text-ink-2">{s}</li>)}</ul>
          <p className="mt-3 line-clamp-5 text-sm leading-6 text-ink-2">{card.description}</p>
          <div className="flex-1" />
          <p className="border-t border-slate-100 pt-3 text-xs text-ink-3"><span className="font-medium text-ink">{card.owner}</span>{card.major ? ` · ${card.major}` : ""} · {card.days <= 0 ? T.swipe.closesToday : `${card.days} days left`}</p>
        </article>
      </div>
      <div className="mt-6 flex justify-center gap-5">
        <button type="button" onClick={() => decide(false)} className="press inline-flex h-14 w-14 items-center justify-center rounded-full border border-slate-300 bg-white text-rose-500 hover:border-rose-400" aria-label={T.swipe.skip}><X className="h-6 w-6" aria-hidden="true" /></button>
        <Link href={`/partners/${card.id}`} className="press inline-flex h-14 w-14 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-600 hover:border-brand-600" aria-label={T.swipe.details}><Check className="h-6 w-6" aria-hidden="true" /></Link>
        <button type="button" onClick={() => decide(true)} className="press inline-flex h-14 w-14 items-center justify-center rounded-full bg-mint text-navy hover:bg-mint-300" aria-label={T.swipe.interested}><Heart className="h-6 w-6" aria-hidden="true" /></button>
      </div>
    </div>
  );
}
