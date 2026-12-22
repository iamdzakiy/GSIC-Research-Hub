import { opportunityCard, ogSize } from "@/lib/og-opportunity";

export const runtime = "nodejs";
export const alt = "GSIC Hub opportunity";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: { slug: string } }) {
  return opportunityCard(decodeURIComponent(params.slug));
}
