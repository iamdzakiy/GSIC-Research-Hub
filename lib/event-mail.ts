// Registration confirmation e-mail with an .ics when the date is exact.
import "server-only";
import { renderEmail } from "@/lib/email-templates";
import { sendViaOutbox } from "@/lib/notify";
import { buildEventIcs } from "@/lib/ics";
import { eventHref, eventTime, eventWhen } from "@/lib/event-links";
import { T } from "@/lib/text";

const MODE: Record<string, string> = { online: T.mail.online, onsite: T.mail.onsite, hybrid: T.mail.hybrid };

interface EventLike { id: string; slug: string | null; type: string; title: string; description: string; startDate: Date; endDate: Date; dateLabel: string | null; location: string; mode: string }

export async function sendRegistrationEmail(user: { email: string; name: string | null }, e: EventLike, site: string) {
  const exact = !e.dateLabel;
  const url = `${site}${eventHref(e)}`;
  const first = user.name?.trim().split(/\s+/)[0] || "";
  const mail = renderEmail({
    subject: `Registration confirmed: ${e.title}`,
    preheader: T.mail.regPre,
    title: T.mail.regTitle,
    body: `Hi${first ? ` ${first}` : ""}, you are registered for ${e.title}. ${exact ? "A calendar invitation is attached." : "The exact date is still to come. We will tell you, and the event will appear on your dashboard."}`,
    facts: [
      [T.mail.when, exact ? `${eventWhen(e)}, ${eventTime(e.startDate)} to ${eventTime(e.endDate)} WIB` : e.dateLabel!],
      [T.mail.where, e.location],
      ["Format", MODE[e.mode] ?? e.mode],
    ],
    cta: T.mail.openEvent,
    url,
    note: e.mode === "online" ? T.mail.zoomNote : undefined,
  }, site);
  await sendViaOutbox(user.email, {
    ...mail,
    attachments: exact
      ? [{ filename: "gsic-event.ics", contentType: "text/calendar; charset=utf-8; method=PUBLISH", content: buildEventIcs({ id: e.id, title: e.title, start: e.startDate, end: e.endDate, location: e.location, description: e.title, url }) }]
      : undefined,
  }, `event-confirm:${user.email}:${e.id}`);
}
