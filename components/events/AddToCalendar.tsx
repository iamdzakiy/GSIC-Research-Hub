"use client";

import { CalendarPlus, Download } from "lucide-react";
import { buildEventIcs } from "@/lib/ics";
import { T } from "@/lib/text";

export interface CalendarWhen { startIso: string; endIso: string; location: string }

const g = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** Two ways to put a confirmed event in a calendar: Google Calendar link and a downloadable .ics (Apple, Outlook). */
export default function AddToCalendar({ id, title, when, url }: { id: string; title: string; when: CalendarWhen; url: string }) {
  const google = `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${g(when.startIso)}/${g(when.endIso)}`, location: when.location, details: url })}`;
  const download = () => {
    const ics = buildEventIcs({ id, title, start: new Date(when.startIso), end: new Date(when.endIso), location: when.location, description: title, url });
    const href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = href; a.download = "gsic-event.ics"; a.click();
    URL.revokeObjectURL(href);
  };
  const btn = "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-800 hover:border-brand-600 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600";
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <a href={google} target="_blank" rel="noopener noreferrer" className={btn}><CalendarPlus className="h-4 w-4" aria-hidden="true" />Google Calendar</a>
      <button type="button" onClick={download} className={btn}><Download className="h-4 w-4" aria-hidden="true" />{T.calendar.ics}</button>
    </div>
  );
}
