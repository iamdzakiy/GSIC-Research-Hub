import { ArrowUpRight } from "lucide-react";
import { GSIC_HUB_GROUP_URL } from "@/lib/community";

/** The session recording and the group invite, in the page flow instead of a popup. The player loads only when near. */
export default function VideoInline({ videoId, title }: { videoId: string; title: string }) {
  return (
    <section lang="id" className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-[1.6fr_1fr] lg:items-center lg:px-8">
      <div className="overflow-hidden rounded-2xl bg-navy">
        <div className="relative pt-[56.25%]">
          <iframe src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0`} title={title} loading="lazy"
            allow="encrypted-media; picture-in-picture" allowFullScreen className="absolute inset-0 h-full w-full border-0" />
        </div>
      </div>
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-ink-2">Ketinggalan sesinya? Tonton rekamannya di sini, lalu masuk grup GSIC Hub supaya info lomba dan event berikutnya sampai duluan.</p>
        <a href={GSIC_HUB_GROUP_URL} target="_blank" rel="noopener noreferrer" className="press mt-4 inline-flex h-11 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-ink">
          Gabung grup <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
