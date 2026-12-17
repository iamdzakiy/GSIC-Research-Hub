"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { btnPrimary } from "@/components/hub/buttons";

const VIDEO_ID = "tMVDaB8SY6c";
const SEEN_KEY = "gsic_sandbox_video_seen";

/** Once per browser session, offers the Sandbox 12 Des recording. The player loads only after the visitor presses play. */
export default function SandboxVideoPopup() {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
    } catch { /* private mode: show anyway */ }
    const t = setTimeout(() => setOpen(true), 1200);
    return () => clearTimeout(t);
  }, []);

  function close() {
    setOpen(false);
    setPlaying(false);
    try { sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* private mode */ }
  }

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-navy/80 p-4" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sandbox-video-title"
        className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 pt-5">
          <div>
            <p className="label-mono text-brand-700">Rekaman acara</p>
            <h2 id="sandbox-video-title" className="mt-1 font-display text-xl font-bold tracking-tight text-ink">
              GSIC Research Sandbox: Pulau Energi Terbarukan
            </h2>
            <p className="mt-1 text-sm text-ink-2">Ketinggalan 12 Desember? Tonton full recording-nya di sini.</p>
          </div>
          <button ref={closeRef} type="button" onClick={close} aria-label="Tutup" className="-mr-1 shrink-0 rounded-md p-2 text-ink-3 hover:bg-slate-100 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-4 aspect-video w-full bg-navy">
          {playing ? (
            <iframe
              className="h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0`}
              title="GSIC Research Sandbox: Pulau Energi Terbarukan"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <button type="button" onClick={() => setPlaying(true)} aria-label="Putar video" className="group relative block h-full w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`} alt="" className="h-full w-full object-cover" />
              <span className="absolute inset-0 flex items-center justify-center bg-navy/30 transition-colors group-hover:bg-navy/20">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-brand-600 shadow-lg">
                  <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                </span>
              </span>
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <a href={`https://youtu.be/${VIDEO_ID}`} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-brand-700 hover:text-brand-800">Buka di YouTube</a>
          <button type="button" onClick={close} className={btnPrimary}>Tutup</button>
        </div>
      </div>
    </div>
  );
}
