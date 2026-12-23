"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Heart, RotateCcw, X } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { btnSecondary } from "@/components/hub/buttons";
import { cn } from "@/lib/cn";
import { confetti } from "@/lib/confetti";
import { DUR } from "@/lib/motion";
import { DECKS, EMPTY_STATE, again, cardKey, decide, isOpportunity, orderDeck, parseState, swiped, undo, type Deck, type SwipeCard, type SwipeKind, type SwipeState } from "@/lib/swipe";
import { useSaved } from "@/lib/useSaved";
import { T } from "@/lib/text";

const STORE = "gsic_swipe";
const TONE: Record<SwipeKind, string> = { scholarship: "bg-cream", competition: "bg-mint", research: "bg-brand-600", career: "bg-slate-400", team: "bg-navy", event: "bg-mint-300" };

function left(iso: string): string {
  const d = Math.ceil((+new Date(iso) - Date.now()) / 86_400_000);
  return d <= 0 ? T.swipe.closesToday : `${d} ${d === 1 ? "day" : "days"} left`;
}

/**
 * One deck for everything that is open. Drag, press or use the arrow keys: right keeps a card, left skips it.
 * Kept opportunities land on the dashboard; teams and programs stay in the list below with their next step.
 */
export default function SwipeDeck({ cards, initial }: { cards: SwipeCard[]; initial: Deck }) {
  const { userProfile } = useAuth();
  const { user, loading, list, send } = useSaved();
  const { toast } = useToast();
  const [deck, setDeck] = useState<Deck>(initial);
  const [state, setState] = useState<SwipeState>(EMPTY_STATE);
  const [ready, setReady] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [dx, setDx] = useState(0);
  const [phase, setPhase] = useState<"rest" | "drag" | "return" | "fly">("rest");
  const [said, setSaid] = useState("");
  const start = useRef<{ x: number; t: number } | null>(null);
  const timer = useRef<number>();
  const syncing = useRef(false);

  useEffect(() => {
    try { setState(parseState(window.localStorage.getItem(STORE))); } catch { /* storage is off: the deck still works for this visit */ }
    setReady(true);
    return () => window.clearTimeout(timer.current);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { window.localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* same */ }
  }, [state, ready]);

  // Kept opportunities go to the account, also the ones kept before signing in.
  useEffect(() => {
    const p = state.picks.find((x) => isOpportunity(x.kind) && !x.synced);
    if (!user || !ready || !p || syncing.current) return;
    syncing.current = true;
    const saved = list.some((o) => o.id === p.id) ? Promise.resolve(true)
      : send("POST", { opportunityId: p.id }, (l) => [...l, { id: p.id, slug: "", title: p.title, organizer: "", deadline: "", type: p.kind, requiredDocuments: [], stage: "saved", checkedDocs: [] }]);
    void saved.then((ok) => {
      syncing.current = false;
      if (!ok) toast("error", `"${p.title}" was not saved to your dashboard.`, { label: "Try again", onClick: () => setState((s) => ({ ...s, picks: s.picks.map((x) => (x.key === p.key ? { ...x, synced: false } : x)) })) });
      setState((s) => ({ ...s, picks: s.picks.map((x) => (x.key === p.key ? { ...x, synced: true } : x)) }));
    });
  }, [state.picks, user, ready, list, send, toast]);

  const counts = useMemo(() => Object.fromEntries(DECKS.map((d) => [d, d === "all" ? cards.length : cards.filter((c) => c.kind === d).length])), [cards]);
  const ordered = useMemo(() => orderDeck(cards, deck, userProfile ?? {}), [cards, deck, userProfile]);
  const seen = useMemo(() => new Set(state.seen), [state.seen]);
  const saved = useMemo(() => new Set(list.map((o) => o.id)), [list]);
  const queue = ordered.filter(({ card }) => !seen.has(cardKey(card)) && !(isOpportunity(card.kind) && saved.has(card.id)));
  const top = queue[0];
  const card = top?.card;

  const settle = (keep: boolean) => {
    if (!card || phase === "fly") return;
    const next = queue[1]?.card;
    const finish = () => {
      setState((s) => decide(s, card, keep));
      setHistory((h) => [...h, cardKey(card)]);
      setSaid(`${keep ? "Kept" : "Skipped"} ${card.title}. ${next ? `Next: ${next.title}` : T.swipe.done}`);
      setPhase("rest"); setDx(0);
      if (keep && !state.picks.length) confetti("saved");
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    setPhase("fly"); setDx((keep ? 1 : -1) * Math.max(window.innerWidth * 0.7, 480));
    timer.current = window.setTimeout(finish, DUR.base * 1000);
  };

  const back = () => {
    const key = history[history.length - 1];
    if (!key || phase === "fly") return;
    const p = state.picks.find((x) => x.key === key);
    setHistory((h) => h.slice(0, -1));
    setState((s) => undo(s, key));
    if (p && user && isOpportunity(p.kind)) void send("DELETE", { opportunityId: p.id }, (l) => l.filter((o) => o.id !== p.id)).then((ok) => { if (!ok) toast("error", `"${p.title}" is still on your dashboard. Remove it there.`); });
  };

  const down = (e: React.PointerEvent<HTMLElement>) => {
    if (phase === "fly" || (e.pointerType === "mouse" && e.button !== 0)) return;
    start.current = { x: e.clientX, t: e.timeStamp }; setPhase("drag"); e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => { if (start.current) setDx(e.clientX - start.current.x); };
  const up = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s) return;
    start.current = null;
    const d = e.clientX - s.x;
    if (swiped(d, e.timeStamp - s.t)) settle(d > 0); else { setPhase("return"); setDx(0); }
  };
  const cancel = () => { start.current = null; setPhase("return"); setDx(0); }; // the browser took over to scroll the page
  const key = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); settle(true); }
    if (e.key === "ArrowLeft") { e.preventDefault(); settle(false); }
  };
  const choose = (d: Deck) => {
    setDeck(d); setHistory([]);
    window.history.replaceState(window.history.state, "", d === "all" ? "/swipe" : `/swipe?deck=${d}`);
  };

  const pull = Math.min(Math.abs(dx) / 90, 1);
  const picks = state.picks.filter((p) => deck === "all" || p.kind === deck);
  const round = "press inline-flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:opacity-40";

  return (
    <div className="mt-5">
      <div role="group" aria-label="What to swipe through" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {DECKS.filter((d) => d === "all" || counts[d]).map((d) => (
          <button key={d} type="button" aria-pressed={d === deck} onClick={() => choose(d)}
            className={cn("press inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2", d === deck ? "border-navy bg-navy text-white" : "border-slate-300 bg-white text-ink-2 hover:border-brand-600")}>
            {T.swipe.decks[d]} <span className={cn("tnum text-xs font-medium", d === deck ? "text-slate-300" : "text-ink-3")}>{counts[d]}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-8 lg:grid-cols-[24rem_1fr]">
        <section aria-label="Cards" onKeyDown={key} className="min-w-0">
          <p className="sr-only" role="status">{said}</p>
          {card ? <>
            <div className="relative mx-auto h-[25rem] max-w-sm touch-pan-y select-none">
              {queue[1] && <div className="absolute inset-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-6" aria-hidden="true" style={{ transform: `translateY(${10 - pull * 10}px) scale(${0.95 + pull * 0.05})`, transition: phase === "drag" ? "none" : "transform var(--dur-base) var(--ease-out)" }}>
                <p className="mt-9 font-display text-xl font-semibold leading-snug text-ink">{queue[1].card.title}</p>
              </div>}
              <article tabIndex={0} aria-label={`${card.badge}: ${card.title}. Right arrow keeps it, left arrow skips it.`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}
                style={{ transform: `translateX(${dx}px) rotate(${Math.max(-14, Math.min(14, dx / 18))}deg)`, transition: phase === "fly" || phase === "return" ? "transform var(--dur-base) var(--ease-out)" : "none" }}
                className="absolute inset-0 flex cursor-grab flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 active:cursor-grabbing">
                <span className={cn("absolute inset-x-0 top-0 h-1.5", TONE[card.kind])} aria-hidden="true" />
                <span className="absolute bottom-6 left-6 rounded border-2 border-mint bg-white px-2 py-0.5 text-sm font-bold text-navy" style={{ opacity: dx > 0 ? pull : 0 }} aria-hidden="true">{T.swipe.keepTag}</span>
                <span className="absolute bottom-6 right-6 rounded border-2 border-rose-400 bg-white px-2 py-0.5 text-sm font-bold text-rose-600" style={{ opacity: dx < 0 ? pull : 0 }} aria-hidden="true">{T.swipe.skipTag}</span>
                <p className="flex items-center justify-between gap-3 text-sm"><span className="font-semibold text-brand-700">{card.badge}</span>{card.deadline && <span suppressHydrationWarning className="tnum shrink-0 font-medium text-ink-2">{left(card.deadline)}</span>}</p>
                <h2 className="mt-3 line-clamp-4 break-words font-display text-xl font-semibold leading-snug text-ink">{card.title}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-ink-3">{card.org}</p>
                {top.why && <p className="mt-2 text-sm font-medium text-mint-800">{top.why}</p>}
                {card.chips.length > 0 && <ul className="mt-3 flex max-h-16 flex-wrap gap-1.5 overflow-hidden">{[...new Set(card.chips)].map((c) => <li key={c} className="max-w-full truncate rounded-md bg-paper-2 px-2 py-1 text-xs text-ink-2">{c}</li>)}</ul>}
                <p className="mt-3 line-clamp-4 text-sm leading-6 text-ink-2">{card.body}</p>
                {card.foot && <p className="mt-auto border-t border-slate-100 pt-3 text-sm text-ink-3">{card.foot}</p>}
              </article>
            </div>
            <div className="mt-6 flex items-center justify-center gap-4">
              <button type="button" onClick={back} disabled={!history.length} aria-label={T.swipe.undo} className={cn(round, "h-11 w-11 border border-slate-300 bg-white text-ink-2 hover:border-brand-600")}><RotateCcw className="h-4 w-4" aria-hidden="true" /></button>
              <button type="button" onClick={() => settle(false)} aria-label={`${T.swipe.skip} ${card.title}`} className={cn(round, "h-14 w-14 border border-slate-300 bg-white text-rose-600 hover:border-rose-400")}><X className="h-6 w-6" aria-hidden="true" /></button>
              <button type="button" onClick={() => settle(true)} aria-label={`${T.swipe.keep} ${card.title}`} className={cn(round, "h-14 w-14 bg-mint text-navy hover:bg-mint-300")}><Heart className="h-6 w-6" aria-hidden="true" /></button>
              <Link href={card.href} aria-label={`${T.swipe.details}: ${card.title}`} className={cn(round, "h-11 w-11 border border-slate-300 bg-white text-ink-2 hover:border-brand-600")}><ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
            </div>
          </> : (
            <div className="mx-auto max-w-sm rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-xl font-semibold text-ink">{T.swipe.done}</h2>
              <p className="mt-2 text-sm leading-6 text-ink-2">{T.swipe.doneHint}</p>
              <button type="button" onClick={() => { setState(again); setHistory([]); }} className={cn(btnSecondary, "mt-4")}>{T.swipe.again}</button>
            </div>
          )}
        </section>

        <section aria-labelledby="picks-h" className="min-w-0">
          <h2 id="picks-h" className="font-display text-xl font-semibold text-ink">{T.swipe.picks} {picks.length > 0 && <span className="tnum text-ink-3">{picks.length}</span>}</h2>
          {picks.length === 0 ? <p className="mt-2 text-sm text-ink-3">{T.swipe.noPicks}</p> : <>
            {picks.some((p) => isOpportunity(p.kind)) && !loading && (user
              ? <p className="mt-2 text-sm text-ink-3"><Link href="/dashboard" className="font-medium text-brand-700 underline">Dashboard</Link>. {T.swipe.onDashboard}</p>
              : <p className="mt-2"><Link href="/auth?mode=signin&next=/swipe" className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-700 underline">{T.swipe.signIn}</Link></p>)}
            <ul className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
              {picks.map((p) => (
                <li key={p.key}><Link href={p.href} className="group flex min-h-14 items-center gap-3 px-4 py-3 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-600">
                  <span className={cn("h-8 w-1 shrink-0 rounded-full", TONE[p.kind])} aria-hidden="true" />
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-ink">{p.title}</span><span className="block text-sm text-ink-3">{p.kind === "team" || p.kind === "event" ? T.swipe.next[p.kind] : T.swipe.details}</span></span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-3" aria-hidden="true" />
                </Link></li>
              ))}
            </ul>
          </>}
        </section>
      </div>
    </div>
  );
}
