/** Runs a query and keeps "it failed" apart from "it returned nothing", so pages can show an error instead of an empty list. */
export async function attempt<T>(run: Promise<T>, fallback: T): Promise<{ failed: boolean; data: T }> {
  try { return { failed: false, data: await run }; }
  catch (e) { console.error("[load]", e instanceof Error ? e.message : e); return { failed: true, data: fallback }; }
}
