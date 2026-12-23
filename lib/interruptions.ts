// At most one thing may interrupt a visit. Whatever claims the visit first (tour, a prompt, a welcome) keeps it; everything else stays inline on the page.
const KEY = "gsic_interrupted_by";
let claimed: string | null = null;

/** True when `name` may interrupt now. Asking again with the same name keeps the claim. */
export function claimInterruption(name: string): boolean {
  let holder = claimed;
  try { holder = sessionStorage.getItem(KEY) ?? claimed; } catch { /* storage blocked: this tab's memory decides */ }
  if (holder && holder !== name) return false;
  claimed = name;
  try { sessionStorage.setItem(KEY, name); } catch { /* blocked */ }
  return true;
}
