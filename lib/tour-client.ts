// Browser side of the tour: cookie I/O and the one overlay rule (tour first, then any other welcome dialog).
import { parseTour, readCookie, serializeTour, shouldShowTour, tourAllowedOn, TOUR_COOKIE, TOUR_VERSION, type TourState } from "@/lib/tour";

export const TOUR_DONE_EVENT = "gsic:tour-done";
export const TOUR_REPLAY_EVENT = "gsic:tour-replay";
const SESSION_KEY = "gsic_tour_session";
let doneInMemory = false;

export const readTour = (): TourState | null => parseTour(readCookie(document.cookie, TOUR_COOKIE));

/** Cookies may be blocked: then "at most once per session" falls back to sessionStorage, then memory. */
function doneThisSession(): boolean {
  if (doneInMemory) return true;
  try { return sessionStorage.getItem(SESSION_KEY) === "1"; } catch { return false; }
}

export const tourDue = (pathname: string): boolean => tourAllowedOn(pathname) && !doneThisSession() && shouldShowTour(readTour());

export function completeTour(now = Date.now()) {
  document.cookie = serializeTour({ v: TOUR_VERSION, completedAt: now, lastVisitAt: now });
  doneInMemory = true;
  try { sessionStorage.setItem(SESSION_KEY, "1"); } catch { /* blocked */ }
  window.dispatchEvent(new Event(TOUR_DONE_EVENT));
}

/** Keeps "last visit" fresh. A due tour is left due, so someone arriving on a deep link still sees it on their next visit home. */
export function touchVisit(now = Date.now()) {
  const s = readTour();
  if (s && !shouldShowTour(s, now)) document.cookie = serializeTour({ ...s, lastVisitAt: now });
}
