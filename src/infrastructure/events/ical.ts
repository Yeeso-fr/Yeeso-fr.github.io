import { type MeetupEvent, MeetupEventSchema } from "@/entities/events/events";
import { toParisDateTime } from "@/entities/shared/values";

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
function toDateTime(value = ""): string | undefined {
  const match = value.match(
    /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/,
  );
  if (!match) return undefined;
  const [, year, month, day, hours, minutes, seconds, utc] = match;
  const local = `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  return utc ? toParisDateTime(new Date(`${local}Z`)) : local;
}

const VEVENT = /^BEGIN:VEVENT$([\s\S]*?)^END:VEVENT$/gm;
// Components nested in a VEVENT (VALARM…): their properties (DESCRIPTION
// of a reminder…) must not overwrite the event's own.
const NESTED_COMPONENT = /^BEGIN:([A-Z-]+)$[\s\S]*?^END:\1$/gm;

/** The lines of each VEVENT, without those of its nested components. */
function eventBlocks(ical: string): string[][] {
  return [...unfold(ical).join("\n").matchAll(VEVENT)].map(([, block]) =>
    block.replace(NESTED_COMPONENT, "").split("\n"),
  );
}

/** `DTSTART;TZID=Europe/Paris:20261211T123000` → `["DTSTART", "20261211T123000"]`. */
function readProperty(line: string): [string, string][] {
  const separator = line.indexOf(":");
  if (separator === -1) return [];
  const name = line.slice(0, separator).split(";")[0];
  return [[name, unescapeText(line.slice(separator + 1))]];
}

function toEvent(lines: string[]): MeetupEvent | undefined {
  const properties = Object.fromEntries(lines.flatMap(readProperty));
  if (properties.STATUS === "CANCELLED") return undefined;
  const event = MeetupEventSchema.safeParse({
    id: properties.UID,
    title: properties.SUMMARY,
    url: properties.URL,
    startsAt: toDateTime(properties.DTSTART),
    endsAt: toDateTime(properties.DTEND),
    description: properties.DESCRIPTION,
  });
  return event.success ? event.data : undefined;
}

/**
 * Parses the VEVENTs of a Meetup iCal feed. Cancelled and malformed events
 * are skipped rather than failing the whole feed.
 */
export function parseMeetupIcal(ical: string): MeetupEvent[] {
  return eventBlocks(ical)
    .map(toEvent)
    .filter((event): event is MeetupEvent => event !== undefined);
}
