/** Scrolls to a form field, focuses it and flashes it, so "something is wrong" always points at the exact spot. */
export function focusField(id: string): boolean {
  const el = document.getElementById(id) ?? document.querySelector<HTMLElement>(`[name="${id}"]`);
  if (!el) return false;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  el.focus({ preventScroll: true });
  el.classList.remove("field-flash");
  void el.offsetWidth; // restart the animation
  el.classList.add("field-flash");
  return true;
}
