import {
  type MeetupEventDetails,
  MeetupEventDetailsSchema,
} from "@/entities/events/events";

/** Third-party JSON: every field is checked before use. */
type JsonLdEvent = {
  "@type"?: unknown;
  eventAttendanceMode?: unknown;
  image?: unknown;
  location?: {
    "@type"?: unknown;
    name?: unknown;
    address?: { addressLocality?: unknown };
  };
};

const asString = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

const JSON_LD_SCRIPT =
  /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g;

/** The items of a JSON-LD block; none when it is not valid JSON. */
function parseJsonLd(json: string): unknown[] {
  try {
    const data: unknown = JSON.parse(json);
    return Array.isArray(data) ? data : [data];
  } catch {
    return [];
  }
}

const isJsonLdEvent = (item: unknown): item is JsonLdEvent =>
  typeof item === "object" &&
  item !== null &&
  "@type" in item &&
  item["@type"] === "Event";

function findJsonLdEvent(html: string): JsonLdEvent | undefined {
  return [...html.matchAll(JSON_LD_SCRIPT)]
    .flatMap(([, json]) => parseJsonLd(json))
    .find(isJsonLdEvent);
}

/** Meetup lists square, 4:3 and 16:9 crops: the 16:9 one suits a card. */
function pickImage(image: unknown): string | undefined {
  const images = (Array.isArray(image) ? image : [image])
    .map((item) =>
      typeof item === "object" && item !== null && "url" in item
        ? item.url
        : item,
    )
    .filter((url): url is string => typeof url === "string");
  return images.find((url) => url.includes("676x380")) ?? images[0];
}

/** The attendance mode says it; older pages only have a virtual location. */
function isOnlineEvent(event: JsonLdEvent): boolean {
  const mode = asString(event.eventAttendanceMode);
  if (mode) return mode.endsWith("OnlineEventAttendanceMode");
  return event.location?.["@type"] === "VirtualLocation";
}

function placeOf(event: JsonLdEvent): { venue?: string; city?: string } {
  const location = typeof event.location === "object" ? event.location : {};
  return {
    venue: asString(location.name),
    city: asString(location.address?.addressLocality),
  };
}

/** Reads venue, attendance mode and picture from a Meetup event page. */
export function parseMeetupEventPage(
  html: string,
): MeetupEventDetails | undefined {
  const event = findJsonLdEvent(html);
  if (!event) return undefined;
  const isOnline = isOnlineEvent(event);
  const details = MeetupEventDetailsSchema.safeParse({
    isOnline,
    ...(isOnline ? {} : placeOf(event)),
    imageUrl: pickImage(event.image),
  });
  return details.success ? details.data : undefined;
}
