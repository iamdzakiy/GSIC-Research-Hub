"use client";
import { TOUR_REPLAY_EVENT } from "@/lib/tour-client";

export default function ReplayTour() {
  return <button type="button" lang="id" onClick={() => window.dispatchEvent(new Event(TOUR_REPLAY_EVENT))} className="hover:text-white">Lihat tur lagi</button>;
}
