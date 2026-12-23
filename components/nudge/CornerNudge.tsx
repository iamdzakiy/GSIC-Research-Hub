"use client";
// Decides when the corner card may appear, then loads it. Rules are in lib/nudges.ts. Mounted once in the portal layout.
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { FIRST_AFTER_MS, OFF_DAYS, nudgeDue, pickNudge, remember, waitsForReading, type Nudge, type NudgeData, type NudgeMemory, type NudgeSession } from "@/lib/nudges";

const NudgeCard = dynamic(() => import("@/components/nudge/NudgeCard"), { ssr: false });
const MEM = "gsic_nudge", SES = "gsic_nudge_session";

function read<T>(store: () => Storage, key: string, empty: T): T {
  try { return { ...empty, ...(JSON.parse(store().getItem(key) ?? "{}") as Partial<T>) }; } catch { return empty; }
}
const write = (store: () => Storage, key: string, v: unknown) => { try { store().setItem(key, JSON.stringify(v)); } catch { /* storage blocked: it may show again */ } };
const local = () => localStorage, session = () => sessionStorage;
const memory = () => read<NudgeMemory>(local, MEM, { seen: [], offUntil: 0 });
const visit = () => read<NudgeSession>(session, SES, { shown: 0, closed: 0, lastAt: 0 });

/** Someone is typing, or a dialog (the tour included) is open. */
const busy = () => !!document.querySelector('[aria-modal="true"]') || document.documentElement.hasAttribute("data-tour-due") || document.hidden || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? "");

export default function CornerNudge() {
  const pathname = usePathname();
  const [card, setCard] = useState<Nudge | null>(null);
  const data = useRef<NudgeData | null>(null);

  useEffect(() => {
    setCard(null);
    let alive = true;
    const since = Date.now();
    const id = setInterval(async () => {
      if (Date.now() - since < FIRST_AFTER_MS || !nudgeDue(pathname, memory(), visit()) || busy()) return;
      if (waitsForReading(pathname) && window.scrollY < (document.documentElement.scrollHeight - window.innerHeight) * 0.6) return;
      // The first screen of the home page belongs to its main button.
      if (pathname === "/" && window.scrollY < window.innerHeight * 0.6) return;
      clearInterval(id);
      data.current ??= await fetch("/api/nudge").then((r) => (r.ok ? (r.json() as Promise<NudgeData>) : {})).catch(() => ({}));
      if (!alive || busy()) return;
      const next = pickNudge(pathname, memory(), visit(), data.current);
      if (!next) return;
      const s = visit();
      write(local, MEM, remember(memory(), next.id));
      write(session, SES, { ...s, shown: s.shown + 1, lastAt: Date.now() });
      setCard(next);
    }, 1500);
    return () => { alive = false; clearInterval(id); };
  }, [pathname]);

  const close = useCallback(() => { const s = visit(); write(session, SES, { ...s, closed: s.closed + 1, lastAt: Date.now() }); setCard(null); }, []);
  const mute = useCallback(() => { write(local, MEM, { ...memory(), offUntil: Date.now() + OFF_DAYS * 86_400_000 }); setCard(null); }, []);
  return card ? <NudgeCard key={card.id} nudge={card} onClose={close} onMute={mute} /> : null;
}
