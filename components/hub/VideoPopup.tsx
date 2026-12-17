"use client";
// One-time announcement video. Opens shortly after the page loads, and stays closed
// for that `id` once dismissed (localStorage). Change `id` to announce a new video.
import { useEffect, useState } from "react";
import VideoModal from "@/components/VideoModal";

export default function VideoPopup({ id, videoUrl, title, delayMs = 1200 }: { id: string; videoUrl: string; title: string; delayMs?: number }) {
  const [open, setOpen] = useState(false);
  const key = `gsic_video_popup_${id}`;

  useEffect(() => {
    try { if (localStorage.getItem(key)) return; } catch { /* storage blocked: show once per load */ }
    const t = setTimeout(() => setOpen(true), delayMs);
    return () => clearTimeout(t);
  }, [key, delayMs]);

  const close = () => {
    setOpen(false);
    try { localStorage.setItem(key, "1"); } catch { /* private mode */ }
  };

  return <VideoModal open={open} onClose={close} videoUrl={videoUrl} title={title} autoplay={false} />;
}
