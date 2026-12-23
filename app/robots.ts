import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

// Private pages are not listed here on purpose: they carry "noindex", which a crawler can only read if it may open the page.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/"] }, sitemap: absoluteUrl("/sitemap.xml") };
}
