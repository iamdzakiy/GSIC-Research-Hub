"use client";
// Announcement: recording video + invite to the GSIC Hub group.
// Opens shortly after every load of the page it is mounted on. Closing it only hides it until the next visit.
import { useEffect, useRef, useState } from "react";
import { m, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Users, X } from "lucide-react";
import { GSIC_HUB_GROUP_URL } from "@/lib/community";
import { confetti } from "@/lib/confetti";

const greet = () => { const h = new Date().getHours(); return h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 18 ? "Selamat sore" : "Selamat malam"; };

const ytId = (u: string) => u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/)?.[1];

export default function VideoPopup({ videoUrl, title, delayMs = 900 }: { videoUrl: string; title: string; delayMs?: number }) {
  const [open, setOpen] = useState(false);
  const [hello, setHello] = useState("Selamat datang");
  const closeRef = useRef<HTMLButtonElement>(null);
  const vid = ytId(videoUrl);

  useEffect(() => {
    if (!vid) return;
    const t = setTimeout(() => { setHello(greet()); setOpen(true); }, delayMs);
    const c = setTimeout(() => confetti("welcome"), delayMs + 350);
    return () => { clearTimeout(t); clearTimeout(c); };
  }, [delayMs, vid]);

  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!vid) return null;
  return (
    <AnimatePresence>
      {open && (
        <m.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-end justify-center overflow-y-auto bg-navy/80 p-3 backdrop-blur-sm sm:items-center sm:p-6"
          onClick={close}
        >
          <m.div
            role="dialog" aria-modal="true" aria-label={title}
            initial={{ y: 28, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-navy-800 shadow-2xl ring-1 ring-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bp-grid-dark pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
            <button ref={closeRef} type="button" onClick={close} aria-label="Tutup"
              className="absolute right-3 top-3 z-10 rounded-full bg-black/40 p-2 text-white/80 transition-colors hover:bg-black/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <m.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }} className="relative px-5 pb-2 pt-6 sm:px-8 sm:pt-8">
              <p className="label-mono text-mint">{hello}, welcome to GSIC Hub</p>
              <h2 className="mt-2 pr-8 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-300">Senang kamu mampir. Ketinggalan sesinya? Tonton rekaman GSIC Research Sandbox di sini.</p>
            </m.div>

            <m.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.24, ease: [0.22, 1, 0.36, 1] }} className="relative mx-5 mt-4 overflow-hidden rounded-xl bg-black ring-1 ring-white/10 sm:mx-8">
              <div className="relative pt-[56.25%]">
                <iframe
                  src={`https://www.youtube.com/embed/${vid}?rel=0&modestbranding=1`}
                  title={title}
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full border-0"
                />
              </div>
            </m.div>

            <m.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.36, ease: [0.22, 1, 0.36, 1] }} className="relative m-5 mt-5 flex flex-col gap-4 rounded-xl border border-mint/25 bg-mint/10 p-4 sm:mx-8 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <m.span animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }} className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-mint/20 text-mint"><Users className="h-5 w-5" aria-hidden="true" /></m.span>
                <div>
                  <p className="font-semibold text-white">Masuk grup GSIC Hub</p>
                  <p className="text-sm leading-5 text-slate-300">Dapat info lomba, event, dan peluang terbaru lebih dulu.</p>
                </div>
              </div>
              <a href={GSIC_HUB_GROUP_URL} target="_blank" rel="noopener noreferrer" onClick={close}
                className="group press inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-mint px-5 text-sm font-semibold text-navy transition-colors hover:bg-mint-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                Gabung grup <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
            </m.div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
