"use client";
/** The outbound apply link, counted for admin stats. */
export default function TrackedLink({ slug, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { slug: string }) {
  return <a {...props} onClick={() => { fetch(`/api/opportunities/${slug}/track`, { method: "POST", body: JSON.stringify({ kind: "click" }), keepalive: true }).catch(() => undefined); }} />;
}
