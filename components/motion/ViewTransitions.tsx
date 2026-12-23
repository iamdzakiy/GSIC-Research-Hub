"use client";
// Shared-element navigation with the View Transitions API. The clicked card's [data-vt="cover"|"title"] elements take the
// name the detail page already uses, and the browser morphs one into the other. Going back runs the same morph in reverse and
// returns to the scroll position the card was clicked at. Names are set at click time because the same item can sit in several
// rails, and a duplicate name cancels the whole transition. Browsers without the API just navigate (template.tsx cross-fades).
import Link, { type LinkProps } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

type VTDocument = Document & { startViewTransition?: (cb: () => Promise<void> | void) => { finished: Promise<void> } };
const HOLD = 700; // never hold the page hostage
const scrollMemo = new Map<string, number>(); // pathname + search -> scrollY when a card there was clicked
const trail: string[] = []; // pages left through a card, so "back to the list" can really go back
let finish: (() => void) | null = null;
let onArrive: (() => void) | null = null;

const here = () => location.pathname + location.search;
const canMorph = () => !!(document as VTDocument).startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const setName = (el: Element, name: string) => (el as HTMLElement).style.setProperty("view-transition-name", name);

/** Hands the page-level names to one card. */
function nameCard(link: Element) {
  document.querySelectorAll("[data-vt-page], [data-vt]").forEach((el) => setName(el, "none"));
  const card = link.closest("[data-vt-card]");
  for (const kind of ["cover", "title"]) { const el = card?.querySelector(`[data-vt="${kind}"]`); if (el) setName(el, `vt-${kind}`); }
}

/** On the way back: put the scroll back, then name the card that leads to the page we just left. */
function arriveBack(leftPath: string) {
  const y = scrollMemo.get(here());
  if (y !== undefined) window.scrollTo({ top: y, behavior: "instant" });
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-vt-card] a[href]")).filter((a) => a.pathname === leftPath);
  const seen = links.find((a) => { const r = a.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }) ?? links[0];
  if (seen) nameCard(seen);
}

function run(navigate: () => void, arrive: (() => void) | null) {
  void (document as VTDocument).startViewTransition!(() => new Promise<void>((resolve) => {
    finish = resolve; onArrive = arrive;
    navigate();
    setTimeout(() => { if (finish === resolve) { finish = null; onArrive?.(); onArrive = null; resolve(); } }, HOLD);
  })).finished.catch(() => undefined);
}

/** Mount once, above the router's own listeners. */
export default function ViewTransitions() {
  const pathname = usePathname();
  const current = useRef(pathname);

  useEffect(() => {
    current.current = pathname;
    if (!finish) return;
    // The route changes as soon as its loading screen shows. Wait for the page itself, or there is nothing to morph into.
    let timer = 0;
    const check = () => {
      if (!finish) return;
      if (document.querySelector(".loader-in")) { timer = window.setTimeout(check, 30); return; }
      const done = finish; finish = null; onArrive?.(); onArrive = null; done();
    };
    check();
    return () => clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    let replaying = false;
    const onPop = (e: PopStateEvent) => {
      const left = current.current;
      if (replaying || left === location.pathname) return; // a filter or hash change on the same page
      const y = scrollMemo.get(here());
      if (!canMorph() || y === undefined || !(e.state as { __NA?: boolean } | null)?.__NA) return;
      e.stopImmediatePropagation();
      run(() => { replaying = true; window.dispatchEvent(new PopStateEvent("popstate", { state: e.state })); replaying = false; }, () => arriveBack(left));
    };
    window.addEventListener("popstate", onPop, true);
    return () => window.removeEventListener("popstate", onPop, true);
  }, []);
  return null;
}

const plainClick = (e: React.MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0);

/** A link whose navigation runs inside a view transition. Modified clicks (new tab) behave as normal links. */
export function TransitionLink({ href, children, className, ...rest }: LinkProps & { children: React.ReactNode; className?: string; "aria-label"?: string }) {
  const router = useRouter();
  return (
    <Link href={href} className={className} {...rest} onClick={(e) => {
      if (!plainClick(e)) return;
      scrollMemo.set(here(), window.scrollY);
      trail.push(here());
      if (!canMorph()) return;
      e.preventDefault();
      nameCard(e.currentTarget);
      run(() => router.push(String(href)), null);
    }}>
      {children}
    </Link>
  );
}

/** "Back to the list". Goes back through history when the visitor came from that list, so filters, scroll and the morph survive. */
export function BackLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={className} onClick={(e) => {
      const last = trail[trail.length - 1];
      if (!plainClick(e) || !last || last.split("?")[0] !== href.split("?")[0]) return;
      e.preventDefault();
      trail.pop();
      history.back();
    }}>
      {children}
    </Link>
  );
}
