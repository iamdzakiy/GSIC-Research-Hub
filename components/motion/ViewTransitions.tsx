"use client";
// Shared-element navigation with the View Transitions API. The clicked card's [data-vt="cover"|"title"] elements take the
// name the detail page already uses, and the browser morphs one into the other. Names are set on click because the same
// item can sit in several rails, and a duplicate name cancels the whole transition. Browsers without the API just navigate (template.tsx cross-fades).
import Link, { type LinkProps } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

type VTDocument = Document & { startViewTransition?: (cb: () => Promise<void> | void) => { finished: Promise<void> } };
let finish: (() => void) | null = null;

/** Mount once. Resolves the pending transition when the new route has rendered. */
export default function ViewTransitions() {
  const pathname = usePathname();
  useEffect(() => {
    if (!finish) return;
    // The route changes as soon as its loading screen shows. Wait for the page itself, or there is nothing to morph into.
    let timer = 0;
    const check = () => { if (!finish) return; if (document.querySelector(".loader-in")) { timer = window.setTimeout(check, 30); return; } finish(); finish = null; };
    check();
    return () => clearTimeout(timer);
  }, [pathname]);
  return null;
}

const setName = (el: Element, name: string) => (el as HTMLElement).style.setProperty("view-transition-name", name);

/** Hands the page-level names to the clicked card. */
function nameCard(link: HTMLElement) {
  document.querySelectorAll("[data-vt-page], [data-vt]").forEach((el) => setName(el, "none"));
  const card = link.closest("[data-vt-card]");
  for (const kind of ["cover", "title"]) { const el = card?.querySelector(`[data-vt="${kind}"]`); if (el) setName(el, `vt-${kind}`); }
}

/** A link whose navigation runs inside a view transition. Modified clicks (new tab) behave as normal links. */
export function TransitionLink({ href, children, className, ...rest }: LinkProps & { children: React.ReactNode; className?: string; "aria-label"?: string }) {
  const router = useRouter();
  return (
    <Link href={href} className={className} {...rest} onClick={(e) => {
      const doc = document as VTDocument;
      if (!doc.startViewTransition || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      nameCard(e.currentTarget);
      doc.startViewTransition(() => new Promise<void>((resolve) => {
        finish = resolve;
        router.push(String(href));
        setTimeout(() => { if (finish === resolve) { finish = null; resolve(); } }, 700); // never hold the page hostage
      }));
    }}>
      {children}
    </Link>
  );
}
