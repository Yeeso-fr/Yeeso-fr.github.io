import { type MeetupEvent, MeetupEventSchema } from "@/entities/events/events";

/** Lines starting with a space or tab continue the previous one (RFC 5545 §3.1). */
function unfold(ical: string): string[] {
  return ical
    .replace(/\r\n/g, "\n")
    .replace(/\n[ \t]/g, "")
    .split("\n");
}

function unescapeText(value: string): string {
  return value.replace(/\\([;,nN])/g, (_, char: string) =>
    char === "n" || char === "N" ? "\n" : char,
  );
}

/**
 * `20261211T123000` (with `TZID=Europe/Paris`, what Meetup sends) →
 * `2026-12-11T12:30:00`, kept as is. A UTC value (`…Z`) is converted to
 * Paris wall-clock time.
 */
function toDateTime(value: string): string | undefined {
  const match = value.match(
    /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/,
  );
  if (!match) return undefined;
  const [, year, month, day, hours, minutes, seconds, utc] = match;
  const local = `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  if (!utc) return local;
  return new Date(`${local}Z`)
    .toLocaleString("sv-SE", { timeZone: "Europe/Paris" })
    .replace(" ", "T");
}

/**
 * Parses the VEVENTs of a Meetup iCal feed. Cancelled and malformed events
 * are skipped rather than failing the whole feed.
 */
export function parseMeetupIcal(ical: string): MeetupEvent[] {
  const events: MeetupEvent[] = [];
  let current: Record<string, string> | undefined;
  // Depth of components nested in the VEVENT (VALARM…), whose properties
  // (DESCRIPTION of a reminder…) must not overwrite the event's own.
  let nested = 0;

  for (const line of unfold(ical)) {
    if (line === "BEGIN:VEVENT") {
      current = {};
      nested = 0;
      continue;
    }
    if (current && line.startsWith("BEGIN:")) {
      nested++;
      continue;
    }
    if (current && nested > 0 && line.startsWith("END:")) {
      nested--;
      continue;
    }
    if (line === "END:VEVENT") {
      if (current && current.STATUS !== "CANCELLED") {
        const event = MeetupEventSchema.safeParse({
          id: current.UID,
          title: current.SUMMARY,
          url: current.URL,
          startsAt: current.DTSTART && toDateTime(current.DTSTART),
          endsAt: current.DTEND && toDateTime(current.DTEND),
          description: current.DESCRIPTION,
        });
        if (event.success) events.push(event.data);
      }
      current = undefined;
      continue;
    }
    if (!current || nested > 0) continue;

    const separator = line.indexOf(":");
    if (separator === -1) continue;
    const name = line.slice(0, separator).split(";")[0];
    current[name] = unescapeText(line.slice(separator + 1));
  }

  return events;
}
