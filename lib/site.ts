/** A malformed NEXT_PUBLIC_SITE_URL (e.g. missing "https://") must never take the whole site down at module load. */
export function siteBase(): URL {
  // Vercel sets VERCEL_PROJECT_PRODUCTION_URL (host only), so canonical links and share images never point at localhost in production.
  for (const value of [process.env.NEXT_PUBLIC_SITE_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]) {
    const raw = (value || "").trim();
    for (const candidate of [raw, raw && `https://${raw}`]) {
      try {
        const url = candidate ? new URL(candidate) : null;
        if (url?.host) return url;
      } catch { /* try next */ }
    }
  }
  return new URL("http://localhost:3000");
}

export const absoluteUrl = (path: string) => new URL(path, siteBase()).toString();
