// When to show the unskippable feature tour. Pure, so the rules are testable.
export const TOUR_VERSION = 2;
export const TOUR_COOKIE = "gsic_tour";
export const AWAY_DAYS = 5;
export const TOUR_PATHS = ["/", "/dashboard", "/opportunities", "/competitions", "/research"] as const;

export interface TourState { v: number; completedAt: number; lastVisitAt: number }

/** Runs before first paint (app/layout.tsx). Marks <html> when the tour is due, so its first step is part of the first paint instead of popping in after the scripts load. */
export const TOUR_SCRIPT = `try{var p=location.pathname,d=${JSON.stringify(TOUR_PATHS)}.indexOf(p)>-1;try{if(sessionStorage.getItem("gsic_tour_session")==="1")d=false}catch(e){}if(d){var m=document.cookie.match(/(?:^|; )${TOUR_COOKIE}=([^;]*)/);if(m){var s=JSON.parse(decodeURIComponent(m[1]));if(s.v>=${TOUR_VERSION}&&Date.now()-s.lastVisitAt<${AWAY_DAYS * 86_400_000})d=false}}if(d)document.documentElement.setAttribute("data-tour-due","1")}catch(e){}`;

/** The tour only ever appears on these exact pages, never on a deep link, a form or a live quiz. */
export const tourAllowedOn = (pathname: string): boolean => (TOUR_PATHS as readonly string[]).includes(pathname);

export function parseTour(raw: string | null | undefined): TourState | null {
  if (!raw) return null;
  try {
    const o = JSON.parse(decodeURIComponent(raw)) as Partial<TourState>;
    return typeof o.v === "number" && typeof o.completedAt === "number" && typeof o.lastVisitAt === "number" ? (o as TourState) : null;
  } catch { return null; }
}

export function shouldShowTour(state: TourState | null, now = Date.now()): boolean {
  if (!state) return true;
  if (state.v < TOUR_VERSION) return true;
  return now - state.lastVisitAt >= AWAY_DAYS * 86_400_000;
}

export const serializeTour = (s: TourState): string =>
  `${TOUR_COOKIE}=${encodeURIComponent(JSON.stringify(s))}; Max-Age=31536000; Path=/; SameSite=Lax`;

export const readCookie = (cookies: string, name: string): string | null =>
  cookies.split("; ").find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1) ?? null;
