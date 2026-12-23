import Link from "next/link";
import { GalleryHorizontalEnd } from "lucide-react";
import type { Deck } from "@/lib/swipe";
import { T } from "@/lib/text";
import { cn } from "@/lib/cn";

/** Opens the swipe deck on the kind of card the visitor is already looking at. */
export default function SwipeLink({ deck, onDark = false, className }: { deck: Deck; onDark?: boolean; className?: string }) {
  return (
    <Link href={deck === "all" ? "/swipe" : `/swipe?deck=${deck}`} className={cn("press inline-flex h-11 items-center gap-2 rounded-lg border px-4 text-sm font-semibold", onDark ? "border-white/25 text-white hover:bg-white/10" : "border-slate-300 bg-white text-ink hover:border-brand-600", className)}>
      <GalleryHorizontalEnd className="h-4 w-4" aria-hidden="true" /> {T.swipe.entry}
    </Link>
  );
}
